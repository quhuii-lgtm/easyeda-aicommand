import type { ICommandContext, ICommandDef } from '../engine/types';
import { findMissingProjectLibraryFootprintUuids, readEmbeddedFootprintSources, readFootprintPadDefinition, readProjectLibrarySources } from '../engine/footprintSilkscreen';
import { stableJson } from '../engine/padHole';
import { pcbSourceRevision } from '../pcb/dsnSourceSnapshot';
import { createGeometryHost } from '../pcb/geometryHost';
import { parseSourceLog, resolveRecords } from '../pcb/sourcelog';

const expansionFields = ['topSolderMask', 'bottomSolderMask', 'topPasteMask', 'bottomPasteMask'] as const;

function readPad(componentId: string, padNumber: string, pads: IPCB_PrimitiveComponentPad[]) {
	const matches = (pads ?? []).filter(pad => pad.getState_PadNumber() === padNumber);
	const pad = matches[0];
	if (matches.length !== 1 || !pad.getState_PrimitiveId() || pad.getState_ParentComponentPrimitiveId() !== componentId)
		throw new Error(`引脚 ${padNumber} 缺少唯一实例焊盘身份`);
	return {
		id: pad.getState_PrimitiveId()!, layer: pad.getState_Layer(), net: pad.getState_Net() ?? '',
		x: pad.getState_X(), y: pad.getState_Y(), rotation: pad.getState_Rotation(), copper: pad.getState_Pad(),
		mask: pad.getState_SolderMaskAndPasteMaskExpansion() ?? null,
	};
}

export async function getInstancePadMaskPlan(params: Record<string, any>, ctx?: ICommandContext, api: typeof eda = eda) {
	const target = ctx?.documentTarget;
	if (!target || target.documentType !== 3 || !target.uuid || !target.parentProjectUuid || !ctx?.assertDocumentTarget)
		throw new Error('缺少当前工程和 PCB 目标身份');
	const { designator, padNumber, side, requested, expectedDigest, expectedOld } = params;
	if (typeof designator !== 'string' || !designator.trim() || typeof padNumber !== 'string' || !padNumber.trim()
		|| (side !== 'top' && side !== 'bottom') || !(requested === 'inherit' || (typeof requested === 'number' && Number.isFinite(requested))))
		throw new Error('需提供位号、字符串脚号、物理面 top/bottom，以及有限 mil 数值或 inherit');
	if (expectedDigest !== undefined && (typeof expectedDigest !== 'string' || !/^[0-9a-f]{64}$/.test(expectedDigest)))
		throw new Error('expectedDigest 必须是 PCB 修订摘要');
	if (expectedOld !== undefined && (!expectedOld || !['inherit', 'explicit'].includes(expectedOld.mode)
		|| (expectedOld.mode === 'explicit' && !Number.isFinite(expectedOld.expansionMil))))
		throw new Error('expectedOld 需提供 inherit，或 explicit 及有限 expansionMil');
	const host = await createGeometryHost(api, params, target.uuid, ctx);
	try {
		const readSource = () => host.read('读取当前 PCB 源码', async () => {
			const value = await api.sys_FileManager.getDocumentSource();
			if (typeof value !== 'string')
				throw new Error('宿主未返回当前 PCB 源码');
			return value;
		});
		const source = await readSource();
		const revision = await pcbSourceRevision(source, target.uuid);
		if (expectedDigest !== undefined && revision !== expectedDigest)
			throw new Error('PCB 修订已变化，请重新定位');
		const document = parseSourceLog(source);
		const { records } = document;
		const effective = resolveRecords(document);
		const components = (await host.read('定位当前 PCB 器件', () => api.pcb_PrimitiveComponent.getAll()))
			?.filter(component => component.getState_Designator() === designator) ?? [];
		if (components.length !== 1)
			throw new Error(`当前 PCB 中位号 ${designator} 缺失或重复`);
		const [component] = components;
		const componentId = component.getState_PrimitiveId();
		const footprintUuid = component.getState_Footprint()?.uuid;
		if (!componentId || !footprintUuid)
			throw new Error('无法获取目标器件和封装的唯一身份');
		const pins = async () => readPad(componentId, padNumber, await host.read('读回指定器件的焊盘', async () => await api.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(componentId) ?? []));
		const before = await pins();
		if (before.layer !== 12 && before.layer !== (side === 'top' ? 1 : 2))
			throw new Error('目标焊盘所在铜面与请求不符');
		const getDefinition = async () => {
			const embedded = await readEmbeddedFootprintSources(host, '读取封装定义');
			const missing = findMissingProjectLibraryFootprintUuids(records, components, embedded.value, host.checkBudget);
			const library = await readProjectLibrarySources(host, missing, '定位目标工程封装定义', host.checkBudget);
			return readFootprintPadDefinition(embedded.value, library, footprintUuid, padNumber, host.checkBudget);
		};
		const definition = await getDefinition();
		const physicalField = side === 'top' ? 'topSolderMask' : 'bottomSolderMask';
		const effectiveMil = before.mask?.[physicalField] ?? null;
		const componentLayer = component.getState_Layer();
		const localSide = componentLayer === 1 ? side : componentLayer === 2 ? side === 'top' ? 'bottom' : 'top' : undefined;
		const sourceField = localSide === 'top' ? 'topSolderExpansion' : 'bottomSolderExpansion';
		const sourceValue = localSide && definition ? definition.data[sourceField] : undefined;
		const attrs = [...effective.values()].filter(record => record.header.type === 'ATTR' && record.data?.parentId === componentId && record.data?.key === 'Footprint');
		const netRecord = definition ? effective.get(`PAD_NET\u0000${JSON.stringify(['PAD_NET', componentId, padNumber, definition.id])}`)?.data : undefined;
		const localLayer = before.layer === 12 ? 12 : localSide === 'top' ? 1 : 2;
		const sourceBound = Boolean(localSide && attrs.length === 1 && attrs[0].data.value === footprintUuid && definition && netRecord
			&& definition.data.layerId === localLayer && netRecord.padNet === before.net
			&& netRecord.attrsMap && typeof netRecord.attrsMap === 'object' && !Array.isArray(netRecord.attrsMap) && Object.keys(netRecord.attrsMap).length === 0
			&& !effective.has(`PAD\u0000${before.id}`));
		const mode = !sourceBound ? 'unverified' : sourceValue === null ? 'inherit'
			: Number.isFinite(sourceValue) && sourceValue === effectiveMil ? 'explicit' : 'unverified';
		if (expectedOld !== undefined && (expectedOld.mode !== mode || (mode === 'explicit' && expectedOld.expansionMil !== effectiveMil)))
			throw new Error('当前阻焊旧值与请求不符或尚未核实');
		const after = await pins();
		if (stableJson(before) !== stableJson(after) || stableJson(definition) !== stableJson(await getDefinition())
			|| await pcbSourceRevision(await readSource(), target.uuid) !== revision)
			throw new Error('检查过程中目标焊盘、封装或 PCB 已变化，请重新预览');
		await host.finish();
		return {
			target, revision, designator, componentId, footprintUuid, padNumber, side, pad: before,
			current: { mode, effectiveMil, sourceValue: sourceValue ?? null, sourceField: localSide ? sourceField : null,
				localPadId: definition?.id ?? null, sourceBound },
			proposed: { field: physicalField, mode: requested === 'inherit' ? 'inherit' : 'explicit', expansionMil: requested === 'inherit' ? null : requested,
				preserve: Object.fromEntries(expansionFields.filter(field => field !== physicalField).map(field => [field, before.mask?.[field] ?? null])) },
			readOnly: true, manufacturingVerified: false,
		};
	}
	catch (error) {
		return host.fail(error, { operation: 'getInstancePadMaskPlan', readOnly: true });
	}
}

export const instancePadMaskPlanCommands: ICommandDef[] = [{
	name: 'pcb.getInstancePadMaskPlan',
	summary: '只读定位单个器件实例的真实焊盘，按板面预览阻焊扩展，分别列出定义来源及宿主读回值',
	params: [
		{ name: 'designator', type: 'string', required: true, description: '当前 PCB 上的唯一路径位号' },
		{ name: 'padNumber', type: 'string', required: true, description: '实际焊盘脚号，使用字符串' },
		{ name: 'side', type: 'string', required: true, description: '物理板面 top 或 bottom' },
		{ name: 'requested', type: 'number|string', required: true, description: '有限 mil 数值，0 表示 1:1 开窗，inherit 为恢复继承的预览' },
		{ name: 'expectedDigest', type: 'string', description: '可选前置 PCB 修订摘要' },
		{ name: 'expectedOld', type: 'object', description: '可选旧值核对，{mode:"inherit"} 或 {mode:"explicit",expansionMil:0}' },
	],
	returns: '{ target, revision, pad, current, proposed, readOnly }；只读预览。来源与实例不一致时保留未核实；制造开窗用 Gerber 核对',
	example: { cmd: 'pcb.getInstancePadMaskPlan', params: { designator: 'U1', padNumber: '1', side: 'top', requested: 0 } },
	handler: getInstancePadMaskPlan,
}];
