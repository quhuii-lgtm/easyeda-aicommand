import type { ICommandContext, ICommandDef } from '../engine/types';
import {
	analyzeFootprintSilkscreen,
	compareFootprintSourceSummaries,
	findMissingProjectLibraryFootprintUuids,
	readEmbeddedFootprintSources,
	readProjectLibrarySources,
	summarizeFootprintSourceSet,
} from '../engine/footprintSilkscreen';
import { pcbSourceRevision } from '../pcb/dsnSourceSnapshot';
import { createGeometryHost } from '../pcb/geometryHost';
import { parseSourceLog, resolveRecords } from '../pcb/sourcelog';

type Side = 'top' | 'bottom';
interface PreviewRequest {
	localPrimitiveId: string;
	segmentIndex: number;
	action: 'move' | 'shorten' | 'delete';
	dxMil?: number;
	dyMil?: number;
	trimStartMil?: number;
	trimEndMil?: number;
}

const METADATA = new Set(['__projectUuid', '__docUuid', '__tabId', '_timeoutMs']);

function assertParams(params: Record<string, any>): { designator: string; side?: Side; localPrimitiveId?: string; expectedDigest: string; preview?: PreviewRequest } {
	const allowed = new Set(['designator', 'side', 'localPrimitiveId', 'expectedDigest', 'preview']);
	const unknown = Object.keys(params).filter(key => !METADATA.has(key) && !allowed.has(key));
	if (unknown.length)
		throw new Error(`不支持的参数：${unknown.join(', ')}`);
	if (typeof params.designator !== 'string' || !params.designator.trim())
		throw new Error('designator 必须是有效位号');
	if (params.side !== undefined && params.side !== 'top' && params.side !== 'bottom')
		throw new Error('side 只能是 top 或 bottom');
	if (params.localPrimitiveId !== undefined && (typeof params.localPrimitiveId !== 'string' || !params.localPrimitiveId.trim()))
		throw new Error('localPrimitiveId 若提供必须是非空字符串');
	if (typeof params.expectedDigest !== 'string' || !/^[a-f\d]{64}$/i.test(params.expectedDigest))
		throw new Error('expectedDigest 必须是当前 PCB 的 64 位 SHA-256 修订摘要');
	if (params.preview !== undefined) {
		const value = params.preview;
		if (!value || typeof value !== 'object' || Array.isArray(value))
			throw new Error('preview 必须是单段几何预览对象');
		const previewAllowed = new Set(['localPrimitiveId', 'segmentIndex', 'action', 'dxMil', 'dyMil', 'trimStartMil', 'trimEndMil']);
		const extra = Object.keys(value).filter(key => !previewAllowed.has(key));
		if (extra.length)
			throw new Error(`preview 不支持的参数：${extra.join(', ')}`);
		if (typeof value.localPrimitiveId !== 'string' || !value.localPrimitiveId.trim())
			throw new Error('preview.localPrimitiveId 必须是封装局部 POLY ID');
		if (!Number.isSafeInteger(value.segmentIndex) || value.segmentIndex < 0)
			throw new Error('preview.segmentIndex 必须是非负整数');
		if (!['move', 'shorten', 'delete'].includes(value.action))
			throw new Error('preview.action 只能是 move、shorten 或 delete');
		for (const key of ['dxMil', 'dyMil', 'trimStartMil', 'trimEndMil']) {
			if (value[key] !== undefined && (typeof value[key] !== 'number' || !Number.isFinite(value[key])))
				throw new Error(`preview.${key} 必须是有限数值`);
		}
		if (value.action === 'move' && (!Number.isFinite(value.dxMil) || !Number.isFinite(value.dyMil) || (value.dxMil === 0 && value.dyMil === 0)))
			throw new Error('move 预览必须给出非零 dxMil 或 dyMil');
		if (value.action === 'move' && ['trimStartMil', 'trimEndMil'].some(key => value[key] !== undefined))
			throw new Error('move 预览不接受缩短参数');
		if (value.action === 'shorten' && (!(Number(value.trimStartMil ?? 0) >= 0) || !(Number(value.trimEndMil ?? 0) >= 0)
			|| Number(value.trimStartMil ?? 0) + Number(value.trimEndMil ?? 0) <= 0)) {
			throw new Error('shorten 预览必须给出正的 trimStartMil 或 trimEndMil');
		}
		if (value.action === 'shorten' && ['dxMil', 'dyMil'].some(key => value[key] !== undefined))
			throw new Error('shorten 预览不接受位移参数');
		if (value.action === 'delete' && ['dxMil', 'dyMil', 'trimStartMil', 'trimEndMil'].some(key => value[key] !== undefined))
			throw new Error('delete 预览不接受位移或缩短参数');
	}
	return {
		designator: params.designator.trim(),
		...(params.side ? { side: params.side } : {}),
		...(params.localPrimitiveId ? { localPrimitiveId: params.localPrimitiveId } : {}),
		expectedDigest: params.expectedDigest.toLowerCase(),
		...(params.preview ? { preview: params.preview as PreviewRequest } : {}),
	};
}

function requiredPcbTarget(ctx?: ICommandContext): NonNullable<ICommandContext['documentTarget']> {
	const target = ctx?.documentTarget;
	if (!target || target.documentType !== 3 || typeof target.uuid !== 'string' || !target.uuid || !ctx?.assertDocumentTarget)
		throw new Error('封装丝印计划需要绑定当前 PCB 工程、板卡和页签身份');
	return target;
}

function readDesignatorRecords(source: string, documentUuid: string): { componentId: string; designator: string; footprintUuid?: string }[] {
	const parsed = parseSourceLog(source);
	if (parsed.docType.toUpperCase() !== 'PCB' || parsed.uuid !== documentUuid)
		throw new Error('源码 DOCHEAD 与当前目标 PCB 不一致');
	const records = resolveRecords(parsed);
	const components = [...records.values()].filter(record => record.header.type === 'COMPONENT' && record.data && typeof record.data === 'object' && !Array.isArray(record.data));
	const result: { componentId: string; designator: string; footprintUuid?: string }[] = [];
	for (const record of components) {
		const componentId = record.header.id;
		if (typeof componentId !== 'string' || !componentId)
			continue;
		const attrs = [...records.values()].filter(item => item.header.type === 'ATTR' && item.data && typeof item.data === 'object' && !Array.isArray(item.data) && item.data.parentId === componentId);
		const designators = attrs.filter(item => item.data.key === 'Designator' && typeof item.data.value === 'string');
		if (designators.length !== 1)
			continue;
		const footprints = attrs.filter(item => item.data.key === 'Footprint' && typeof item.data.value === 'string');
		result.push({ componentId, designator: designators[0].data.value, footprintUuid: footprints.length === 1 ? footprints[0].data.value : undefined });
	}
	return result;
}

function previewSegment(stroke: any, request: PreviewRequest): Record<string, unknown> {
	const segment = stroke.global.segments[request.segmentIndex];
	if (!segment)
		throw new Error(`POLY ${request.localPrimitiveId} 没有 segmentIndex=${request.segmentIndex}`);
	if (segment.type !== 'line')
		throw new Error('几何预览只支持单段直线；圆弧及整条多段路径不会被近似改写');
	const a = { ...segment.a };
	const b = { ...segment.b };
	if (request.action === 'move') {
		const dx = request.dxMil!;
		const dy = request.dyMil!;
		return {
			action: request.action,
			segmentIndex: request.segmentIndex,
			before: { a, b },
			after: { a: { x: a.x + dx, y: a.y + dy }, b: { x: b.x + dx, y: b.y + dy } },
			neighborJoins: 'not-adjusted; endpoint continuity must be reviewed',
			clearance: { status: 'candidate-unvalidated', reason: '这是单段几何预览；未重算制造丝印间距或其他线段连接' },
		};
	}
	if (request.action === 'shorten') {
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const length = Math.hypot(dx, dy);
		const trimStart = request.trimStartMil ?? 0;
		const trimEnd = request.trimEndMil ?? 0;
		if (!(length > trimStart + trimEnd))
			throw new Error('缩短量必须小于该直线段长度');
		const ux = dx / length;
		const uy = dy / length;
		return {
			action: request.action,
			segmentIndex: request.segmentIndex,
			before: { a, b, lengthMil: length },
			after: {
				a: { x: a.x + ux * trimStart, y: a.y + uy * trimStart },
				b: { x: b.x - ux * trimEnd, y: b.y - uy * trimEnd },
				lengthMil: length - trimStart - trimEnd,
			},
			neighborJoins: 'not-adjusted; endpoint continuity must be reviewed',
			clearance: { status: 'candidate-unvalidated', reason: '这是单段几何预览；未重算制造丝印间距或其他线段连接' },
		};
	}
	return {
		action: request.action,
		segmentIndex: request.segmentIndex,
		before: { a, b },
		after: null,
		removedGeometry: { a, b },
		neighborJoins: 'not-reconnected; endpoint continuity must be reviewed',
		clearance: { status: 'candidate-unvalidated', reason: '这是删除候选预览；未计算邻近制造几何间距' },
	};
}

async function getInstanceSilkscreenPlan(params: Record<string, any>, ctx?: ICommandContext) {
	const input = assertParams(params);
	const target = requiredPcbTarget(ctx);
	const assertTarget = async () => {
		ctx!.stopSignal?.assertActive();
		await ctx!.assertDocumentTarget!();
	};
	await assertTarget();
	const host = await createGeometryHost(eda, params, target.uuid, { assertDocumentTarget: assertTarget });
	try {
		const baseline = await host.getBaseline();
		const before = await host.read('读取封装丝印预览的 PCB 源码', () => eda.sys_FileManager.getDocumentSource());
		if (typeof before !== 'string' || !before.trim())
			throw new Error('当前 PCB 源码读取失败');
		const revision = await pcbSourceRevision(before, target.uuid);
		if (revision !== input.expectedDigest)
			throw new Error(`PCB 修订已变化：expectedDigest=${input.expectedDigest}，当前=${revision}。请重新读取修订后再预览`);
		const componentRefs = readDesignatorRecords(before, target.uuid);
		const matches = componentRefs.filter(item => item.designator === input.designator);
		if (matches.length !== 1)
			throw new Error(matches.length === 0 ? `当前 PCB 没有唯一匹配位号 ${input.designator}` : `位号 ${input.designator} 重复，不能安全绑定单个器件实例`);
		const selectedComponent = matches[0];
		const embeddedBefore = await readEmbeddedFootprintSources(host, '读取封装丝印计划的文档嵌入封装来源');
		if (!embeddedBefore.available)
			throw new Error(embeddedBefore.reason ?? '文档嵌入封装来源不可用');
		const components = await host.read('读取当前 PCB 器件实例', async () => {
			if (typeof eda.pcb_PrimitiveComponent?.getAll !== 'function')
				throw new Error('公开 pcb_PrimitiveComponent.getAll() 不可用');
			const value = await eda.pcb_PrimitiveComponent.getAll();
			if (!Array.isArray(value))
				throw new Error('PCB 器件读取未返回完整数组');
			return value;
		});
		const projectUuids = findMissingProjectLibraryFootprintUuids(before ? parseSourceLog(before).records as any : [], components, embeddedBefore.value, host.checkBudget);
		const projectBefore = await readProjectLibrarySources(host, projectUuids, '读取封装丝印计划的安全工程库回退来源', host.checkBudget);
		const report = analyzeFootprintSilkscreen({ pcbRecords: parseSourceLog(before).records as any, components, footprintSources: embeddedBefore.value, projectLibrarySources: projectBefore, minClearance: 0, checkedObjects: [], checkBudget: host.checkBudget });
		const footprintData = readDesignatorRecords(before, target.uuid).filter(item => item.componentId === selectedComponent.componentId);
		if (footprintData.length !== 1 || !footprintData[0].footprintUuid)
			throw new Error(`位号 ${input.designator} 没有唯一、有效的封装关联`);
		const targetStrokes = report.strokes.filter(stroke => stroke.sourceIdentity.componentId === selectedComponent.componentId
			&& stroke.sourceIdentity.footprintUuid === footprintData[0].footprintUuid
			&& (!input.side || stroke.side === input.side)
			&& (!input.localPrimitiveId || stroke.sourceIdentity.localPrimitiveId === input.localPrimitiveId));
		if (!targetStrokes.length) {
			const unsupported = report.unsupported.filter(item => item.componentId === selectedComponent.componentId);
			throw new Error(`位号 ${input.designator} 没有可证实的匹配 POLY 丝印来源${unsupported.length ? `：${unsupported.map(item => item.reason).join('；')}` : ''}`);
		}
		if (input.preview && !targetStrokes.some(stroke => stroke.sourceIdentity.localPrimitiveId === input.preview!.localPrimitiveId))
			throw new Error(`预览目标 POLY ${input.preview.localPrimitiveId} 不属于位号 ${input.designator} 的已读来源`);
		const previewStroke = input.preview ? targetStrokes.find(stroke => stroke.sourceIdentity.localPrimitiveId === input.preview!.localPrimitiveId)! : undefined;
		const preview = previewStroke && input.preview ? previewSegment(previewStroke, input.preview) : undefined;
		const embeddedAfter = await readEmbeddedFootprintSources(host, '复核封装丝印计划的文档嵌入封装来源');
		const projectAfter = await readProjectLibrarySources(host, projectUuids, '复核封装丝印计划的安全工程库回退来源', host.checkBudget);
		if (!embeddedAfter.available || !compareFootprintSourceSummaries(report.sourceSummary, summarizeFootprintSourceSet(embeddedAfter.value, projectAfter, host.checkBudget)))
			throw new Error('预览期间封装来源、工程库身份或有效来源发生变化，结果作废');
		const after = await host.read('复核封装丝印预览的 PCB 修订', () => eda.sys_FileManager.getDocumentSource());
		if (typeof after !== 'string' || await pcbSourceRevision(after, target.uuid) !== revision)
			throw new Error('预览期间 PCB 源码发生变化，结果作废');
		await host.assertBaseline(baseline);
		await host.finish();
		return {
			target,
			designator: input.designator,
			componentId: selectedComponent.componentId,
			footprintUuid: footprintData[0].footprintUuid,
			revision,
			sourceStable: true,
			readOnly: true,
			geometryUnit: 'mil',
			coordinateSpace: 'PCB global coordinates',
			coverage: { complete: false, supportedSubset: report.coverage.supportedSubset, sourceMapping: 'component id + unique designator/footprint ATTR + runtime placement + unique effective source POLY', unsupported: report.unsupported.filter(item => item.componentId === selectedComponent.componentId) },
			strokes: targetStrokes,
			...(preview ? { preview: { localPrimitiveId: input.preview!.localPrimitiveId, ...preview } } : {}),
			limitations: ['只提供板上实例几何预览，不调用封装或 PCB 写入 API。', '间距和板厂丝印验收未在预览中验证；所有间距结论均为候选。', '每次预览只改变单段直线的几何假设，不自动调整邻接线段，因此需复核端点连续性。'],
		};
	}
	catch (error) {
		return host.fail(error, { operation: 'getInstanceSilkscreenPlan', readOnly: true });
	}
}

export const instanceSilkscreenPlanCommands: ICommandDef[] = [{
	name: 'pcb.getInstanceSilkscreenPlan',
	summary: '只读读取指定 PCB 器件实例的可证实封装丝印 POLY，并预览单段直线移动、缩短或删除；不写入工程',
	params: [
		{ name: 'designator', type: 'string', required: true, description: '当前 PCB 上唯一位号；命令同时绑定活动工程、板卡和页签。' },
		{ name: 'expectedDigest', type: 'string', required: true, description: '先读取当前 PCB 修订摘要；源码变化时拒绝使用过期预览。' },
		{ name: 'side', type: 'string', description: '可选顶面 top 或底面 bottom。' },
		{ name: 'localPrimitiveId', type: 'string', description: '可选封装来源中的 POLY 图元 ID，用于精确筛选。' },
		{ name: 'preview', type: 'object', description: '可选几何预览：指定 localPrimitiveId、segmentIndex 和 action=move/shorten/delete。move 用 dxMil/dyMil，shorten 用 trimStartMil/trimEndMil，单位 mil。' },
	],
	returns: '板卡目标、修订、来源身份、封装局部与 PCB 全局几何、只读预览和候选限制。来源覆盖不完整；不修改板内图元、封装来源或共享库。',
	example: { cmd: 'pcb.getInstanceSilkscreenPlan', params: { designator: 'R21', expectedDigest: '<pcb.getRevision 返回的摘要>', side: 'top', preview: { localPrimitiveId: '<POLY ID>', segmentIndex: 0, action: 'shorten', trimEndMil: 4 } } },
	handler: getInstanceSilkscreenPlan,
}];
