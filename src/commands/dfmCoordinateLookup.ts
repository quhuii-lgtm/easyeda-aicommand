import type { ICommandContext, ICommandDef } from '../engine/types';
import type { GeometryHost } from '../pcb/geometryHost';
import { pcbSourceRevision } from '../pcb/dsnSourceSnapshot';
import { createGeometryHost } from '../pcb/geometryHost';

const MAX_CANDIDATES_PER_KIND = 20;

interface Point { x: number; y: number }

function number(value: unknown, label: string): number {
	if (typeof value !== 'number' || !Number.isFinite(value))
		throw new Error(`${label} 必须是有限数值`);
	return value;
}

function requiredString(value: unknown, label: string): string {
	if (typeof value !== 'string' || !value.trim())
		throw new Error(`${label} 缺失`);
	return value;
}

function state(object: any, getter: string, label: string): unknown {
	if (typeof object?.[getter] !== 'function')
		throw new Error(`${label} 缺少 ${getter} 读取接口`);
	const value = object[getter]();
	if (value === undefined || value === null)
		throw new Error(`${label} 的 ${getter} 读回为空`);
	return value;
}

function pointDistance(a: Point, b: Point): number {
	return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointToSegmentDistance(point: Point, start: Point, end: Point): { distanceMil: number; nearestPoint: Point } {
	const dx = end.x - start.x;
	const dy = end.y - start.y;
	const lengthSquared = dx * dx + dy * dy;
	const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
	const nearestPoint = { x: start.x + t * dx, y: start.y + t * dy };
	return { distanceMil: pointDistance(point, nearestPoint), nearestPoint };
}

function checkInput(params: Record<string, any>) {
	const originalFinding = params.originalFinding;
	if (originalFinding === undefined)
		throw new Error('originalFinding 必须透传原始 DFM 报告行');
	const coordinate = params.coordinate;
	if (!coordinate || typeof coordinate !== 'object' || Array.isArray(coordinate))
		throw new Error('coordinate 必须是板内坐标 { x, y }，单位 mil；拼板坐标请先转换到单板');
	const point = { x: number(coordinate.x, 'coordinate.x'), y: number(coordinate.y, 'coordinate.y') };
	const layerId = number(params.layerId, 'layerId');
	if (!Number.isInteger(layerId) || layerId <= 0)
		throw new Error('layerId 必须是正整数物理铜层 ID');
	const radiusMil = number(params.radiusMil, 'radiusMil');
	if (radiusMil <= 0)
		throw new Error('radiusMil 必须大于 0；搜索范围由本次请求的有限半径限定');
	if (params.expectedRevision !== undefined && (typeof params.expectedRevision !== 'string' || !/^[0-9a-f]{64}$/i.test(params.expectedRevision)))
		throw new Error('expectedRevision 必须是 64 位十六进制 PCB 修订摘要');
	return { originalFinding, point, layerId, radiusMil, expectedRevision: params.expectedRevision as string | undefined };
}

async function readSnapshot(host: GeometryHost, target: NonNullable<ICommandContext['documentTarget']>): Promise<{ source: string; revision: string }> {
	const project = await host.read('核对 DFM 反查目标工程', () => eda.dmt_Project.getCurrentProjectInfo());
	if (!project || project.uuid !== target.parentProjectUuid)
		throw new Error('当前工程与 DFM 坐标反查目标工程不一致');
	const source = await host.read('读取当前 PCB 源码修订', () => eda.sys_FileManager.getDocumentSource());
	if (typeof source !== 'string' || !source.trim())
		throw new Error('当前 PCB 源码不可读');
	const revision = await pcbSourceRevision(source, target.uuid);
	const afterProject = await host.read('复核 DFM 反查目标工程', () => eda.dmt_Project.getCurrentProjectInfo());
	if (!afterProject || afterProject.uuid !== target.parentProjectUuid)
		throw new Error('读取期间当前工程已变化');
	return { source, revision };
}

function withinRadius(distanceMil: number, radiusMil: number) {
	return distanceMil <= radiusMil;
}

function isKnownCopperLayerId(layerId: number) {
	return layerId === 1 || layerId === 2 || (layerId >= 15 && layerId <= 44);
}

// Capture a settled SDK read failure inside the guarded callback. A timeout,
// stop or focus failure still trips the host guard and invalidates the result.
async function readOptionalObjects(host: GeometryHost, label: string, read: () => unknown): Promise<any[]> {
	const result = await host.read(label, async () => {
		try {
			return { ok: true as const, value: await read() };
		}
		catch (error) {
			return { ok: false as const, error };
		}
	});
	if (!result.ok)
		throw result.error;
	if (!Array.isArray(result.value))
		throw new Error(`${label}未返回完整数组`);
	return result.value;
}

export async function lookupDfmCoordinate(params: Record<string, any>, ctx?: ICommandContext) {
	const input = checkInput(params);
	const target = ctx?.documentTarget;
	if (!target || target.documentType !== 3 || !target.uuid || !target.parentProjectUuid || !target.tabId || !ctx?.assertDocumentTarget)
		throw new Error('DFM 坐标反查需要绑定的工程、PCB 和页签身份');
	const host = await createGeometryHost(eda, params, target.uuid, ctx);
	try {
		const before = await readSnapshot(host, target);
		if (input.expectedRevision && input.expectedRevision !== before.revision)
			throw new Error('PCB 修订已变化，原 DFM 坐标可能已过期；请重新导出报告后再查');

		const layers = await host.read('读取 PCB 物理图层', () => eda.pcb_Layer.getAllLayers());
		if (!Array.isArray(layers))
			throw new Error('PCB 物理图层读取未返回完整数组');
		const layer = layers.find((item: any) => Number(item?.id ?? item?.layer) === input.layerId);
		if (!layer || !isKnownCopperLayerId(input.layerId) || !['SIGNAL', 'PLANE'].includes(String(layer.type ?? '').toUpperCase()))
			throw new Error(`layerId ${input.layerId} 不是可确认的物理铜层`);

		const padsById = new Map<string, any>();
		const readStatus: Record<string, { status: 'read' | 'partial' | 'unknown'; count: number; reason?: string }> = {};
		const objectIssues: Array<{ category: string; objectId?: string; reason: string }> = [];
		let padCount = 0;
		let pinListsRead = 0;
		if (typeof eda.pcb_PrimitiveComponent?.getAll !== 'function' || typeof eda.pcb_PrimitiveComponent?.getAllPinsByPrimitiveId !== 'function') {
			readStatus.pads = { status: 'unknown', count: 0, reason: '当前 SDK 未提供器件焊盘枚举接口' };
		}
		else {
			try {
				const components = await readOptionalObjects(host, '读取 PCB 器件列表', () => eda.pcb_PrimitiveComponent.getAll());
				for (const component of components) {
					ctx?.stopSignal?.assertActive();
					host.checkBudget();
					let componentId = '';
					let designator: unknown;
					try {
						componentId = requiredString(state(component, 'getState_PrimitiveId', '器件'), '器件 ID');
						designator = typeof component.getState_Designator === 'function' ? component.getState_Designator() : undefined;
						if (typeof eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId !== 'function')
							throw new Error('当前 SDK 不支持按器件读取焊盘');
						const pins = await readOptionalObjects(host, `读取器件 ${componentId} 焊盘列表`, () => eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(componentId));
						pinListsRead++;
						for (const pad of pins) {
							ctx?.stopSignal?.assertActive();
							host.checkBudget();
							try {
								const padId = requiredString(state(pad, 'getState_PrimitiveId', '焊盘'), '焊盘 ID');
								const padLayer = Number(state(pad, 'getState_Layer', `焊盘 ${padId}`));
								if (padLayer !== input.layerId && padLayer !== 12)
									continue;
								const padNumber = typeof pad.getState_PadNumber === 'function' ? pad.getState_PadNumber() : undefined;
								const x = number(state(pad, 'getState_X', `焊盘 ${padId}`), `焊盘 ${padId} X`);
								const y = number(state(pad, 'getState_Y', `焊盘 ${padId}`), `焊盘 ${padId} Y`);
								const distanceMil = pointDistance(input.point, { x, y });
								if (!withinRadius(distanceMil, input.radiusMil))
									continue;
								padsById.set(padId, {
									kind: 'pad',
									primitiveId: padId,
									designator: typeof designator === 'string' ? designator : null,
									padNumber: padNumber == null ? null : String(padNumber),
									net: pad.getState_Net?.() ?? null,
									layerId: padLayer,
									x,
									y,
									distanceMil,
									distanceDefinition: '焊盘 SDK 锚点到报告坐标的中心距离；不等于焊盘边缘净距',
									attribution: 'candidate-only',
								});
								padCount++;
							}
							catch (error) { objectIssues.push({ category: 'pads', objectId: componentId || undefined, reason: String(error) }); }
						}
					}
					catch (error) { objectIssues.push({ category: 'pads', objectId: componentId || undefined, reason: String(error) }); }
				}
				readStatus.pads = objectIssues.some(issue => issue.category === 'pads')
					? { status: pinListsRead ? 'partial' : 'unknown', count: padCount, reason: '部分器件或焊盘无法读取；详见 objectIssues' }
					: { status: 'read', count: padCount };
			}
			catch (error) { readStatus.pads = { status: 'unknown', count: 0, reason: String(error) }; }
		}
		const padCandidates = [...padsById.values()].sort((a, b) => a.distanceMil - b.distanceMil).slice(0, MAX_CANDIDATES_PER_KIND);

		let rawLines: any[] = [];
		if (typeof eda.pcb_PrimitiveLine?.getAll !== 'function') {
			readStatus.tracks = { status: 'unknown', count: 0, reason: '当前 SDK 未提供走线枚举接口' };
		}
		else {
			try {
				rawLines = await readOptionalObjects(host, '读取 PCB 走线列表', () => eda.pcb_PrimitiveLine.getAll());
			}
			catch (error) { readStatus.tracks = { status: 'unknown', count: 0, reason: String(error) }; }
		}
		const lineCandidateValues: any[] = [];
		for (const line of rawLines) {
			ctx?.stopSignal?.assertActive();
			host.checkBudget();
			try {
				const id = requiredString(state(line, 'getState_PrimitiveId', '走线'), '走线 ID');
				if (Number(state(line, 'getState_Layer', `走线 ${id}`)) !== input.layerId)
					continue;
				const start = { x: number(state(line, 'getState_StartX', `走线 ${id}`), `走线 ${id} 起点 X`), y: number(state(line, 'getState_StartY', `走线 ${id}`), `走线 ${id} 起点 Y`) };
				const end = { x: number(state(line, 'getState_EndX', `走线 ${id}`), `走线 ${id} 终点 X`), y: number(state(line, 'getState_EndY', `走线 ${id}`), `走线 ${id} 终点 Y`) };
				const { distanceMil, nearestPoint } = pointToSegmentDistance(input.point, start, end);
				if (!withinRadius(distanceMil, input.radiusMil))
					continue;
				lineCandidateValues.push({ kind: 'track', primitiveId: id, net: line.getState_Net?.() ?? null, layerId: input.layerId, start, end, widthMil: number(state(line, 'getState_LineWidth', `走线 ${id}`), `走线 ${id} 线宽`), nearestPoint, distanceMil, distanceDefinition: '报告坐标到走线中心线段的距离；未扣除线宽，不等于铜边净距', attribution: 'candidate-only' });
			}
			catch (error) { objectIssues.push({ category: 'tracks', reason: String(error) }); }
		}
		if (readStatus.tracks?.status !== 'unknown') {
			readStatus.tracks = objectIssues.some(issue => issue.category === 'tracks')
				? { status: lineCandidateValues.length ? 'partial' : 'unknown', count: lineCandidateValues.length, reason: '部分走线字段不可读；详见 objectIssues' }
				: { status: 'read', count: lineCandidateValues.length };
		}
		const totalTrackCandidates = lineCandidateValues.length;
		const lineCandidates = lineCandidateValues.sort((a, b) => a.distanceMil - b.distanceMil).slice(0, MAX_CANDIDATES_PER_KIND);

		let rawVias: any[] = [];
		if (typeof eda.pcb_PrimitiveVia?.getAll !== 'function') {
			readStatus.vias = { status: 'unknown', count: 0, reason: '当前 SDK 未提供过孔枚举接口' };
		}
		else {
			try {
				rawVias = await readOptionalObjects(host, '读取 PCB 过孔列表', () => eda.pcb_PrimitiveVia.getAll());
			}
			catch (error) { readStatus.vias = { status: 'unknown', count: 0, reason: String(error) }; }
		}
		const viaCandidateValues: any[] = [];
		for (const via of rawVias) {
			ctx?.stopSignal?.assertActive();
			host.checkBudget();
			try {
				const id = requiredString(state(via, 'getState_PrimitiveId', '过孔'), '过孔 ID');
				const x = number(state(via, 'getState_X', `过孔 ${id}`), `过孔 ${id} X`);
				const y = number(state(via, 'getState_Y', `过孔 ${id}`), `过孔 ${id} Y`);
				const distanceMil = pointDistance(input.point, { x, y });
				if (!withinRadius(distanceMil, input.radiusMil))
					continue;
				viaCandidateValues.push({ kind: 'via', primitiveId: id, net: via.getState_Net?.() ?? null, x, y, diameterMil: number(state(via, 'getState_Diameter', `过孔 ${id}`), `过孔 ${id} 外径`), holeDiameterMil: number(state(via, 'getState_HoleDiameter', `过孔 ${id}`), `过孔 ${id} 孔径`), viaType: via.getState_ViaType?.() ?? null, layerSpan: 'unknown-from-current-enumeration', distanceMil, distanceDefinition: '过孔中心到报告坐标的距离；不证明过孔跨越所选层或实际净距', attribution: 'candidate-only' });
			}
			catch (error) { objectIssues.push({ category: 'vias', reason: String(error) }); }
		}
		if (readStatus.vias?.status !== 'unknown') {
			readStatus.vias = objectIssues.some(issue => issue.category === 'vias')
				? { status: viaCandidateValues.length ? 'partial' : 'unknown', count: viaCandidateValues.length, reason: '部分过孔字段不可读；详见 objectIssues' }
				: { status: 'read', count: viaCandidateValues.length };
		}
		const totalViaCandidates = viaCandidateValues.length;
		const viaCandidates = viaCandidateValues.sort((a, b) => a.distanceMil - b.distanceMil).slice(0, MAX_CANDIDATES_PER_KIND);

		const after = await readSnapshot(host, target);
		if (after.revision !== before.revision)
			throw new Error('坐标反查期间 PCB 修订发生变化，候选结果已作废');
		const candidates = [...padCandidates, ...lineCandidates, ...viaCandidates].sort((a: any, b: any) => a.distanceMil - b.distanceMil);
		const totalCandidates = padsById.size + totalTrackCandidates + totalViaCandidates;
		const truncated = padsById.size > MAX_CANDIDATES_PER_KIND || totalTrackCandidates > MAX_CANDIDATES_PER_KIND || totalViaCandidates > MAX_CANDIDATES_PER_KIND;
		await host.finish();
		return {
			originalFinding: input.originalFinding,
			coordinate: { ...input.point, unit: 'mil', basis: 'single-board-coordinate' },
			physicalLayer: { id: input.layerId, name: layer.name ?? null, type: layer.type, enabledStatus: layer.layerStatus == null ? 'unknown' : layer.layerStatus === 0 ? 'disabled' : 'enabled' },
			search: { radiusMil: input.radiusMil, finiteBounded: true, maxCandidatesPerKind: MAX_CANDIDATES_PER_KIND },
			target,
			revision: { before: before.revision, after: after.revision, status: 'current', expectedRevisionProvided: Boolean(input.expectedRevision), expectedRevisionPurpose: '只核对本次读取的 PCB 与调用方给出的摘要一致；不证明官方 DFM 坐标来自此修订' },
			candidates: { count: candidates.length, totalWithinRadius: totalCandidates, truncated, maxPerKind: MAX_CANDIDATES_PER_KIND, items: candidates, byKind: { pads: padCandidates.length, tracks: lineCandidates.length, vias: viaCandidates.length } },
			attribution: { status: 'candidate-only', uniqueSourceObjectVerified: false, reportCoordinateSourceIdentityVerified: false, notes: ['原报告行按输入原样保留，不解析或改写。', 'expectedRevision 只绑定当前 PCB，不认证报告坐标来源。', '最近对象只作为定位候选；候选距离不是边缘净距、碰撞结论或唯一来源证明。', '坐标必须是单板内坐标；拼板坐标需要先按确认的刚体变换转换。', '过孔的跨层范围未由当前枚举读取，不能据此证明它接触指定层。'] },
			coverage: { readStatus, objectIssues, enumerated: ['component-pads', 'tracks'], vias: 'enumerated; physical layer span unknown', arcs: 'not enumerated', copperFills: 'not enumerated', silkscreenAndMask: 'not enumerated', multiLayerPadInclusion: 'SDK layer 12 included as multilayer pad candidate' },
			readOnly: true,
		};
	}
	catch (error) { return host.fail(error, { operation: 'pcb.lookupDfmCoordinate', readOnly: true, target }); }
}

export const dfmCoordinateLookupCommands: ICommandDef[] = [{
	name: 'pcb.lookupDfmCoordinate',
	summary: '按单板坐标只读查找附近焊盘、走线和过孔候选；保留原始 DFM 报告行，不证明唯一来源、边缘净距或跨层接触',
	params: [
		{ name: 'originalFinding', type: 'object|string', required: true, description: '官方 DFM 报告原始行，作为不修改的证据透传' },
		{ name: 'coordinate', type: 'object', required: true, description: '单板坐标 {x,y}，单位 mil；拼板坐标须先转换' },
		{ name: 'layerId', type: 'number', required: true, description: '目标物理铜层 ID' },
		{ name: 'radiusMil', type: 'number', required: true, description: '有限正数搜索半径，单位 mil；结果每类最多返回 20 个候选' },
		{ name: 'expectedRevision', type: 'string', description: '可选；来自同一 PCB 的 pcb.getRevision.digest。提供后可拒绝过期报告坐标' },
	],
	returns: '{ originalFinding, coordinate, physicalLayer, target, revision, candidates, attribution, coverage, readOnly }；个别读取失败时保留其他候选并报告覆盖，焦点或修订变化使结果失效。候选距离非制造净距',
	example: { cmd: 'pcb.lookupDfmCoordinate', params: { originalFinding: { code: 'SOLDER_MASK', message: 'clearance detail' }, coordinate: { x: 1200, y: 860 }, layerId: 1, radiusMil: 100, expectedRevision: '<pcb.getRevision.digest>' } },
	handler: lookupDfmCoordinate,
}];
