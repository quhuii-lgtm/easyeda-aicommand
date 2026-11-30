import type { ICommandContext, ICommandDef } from '../engine/types';
import { compareDocumentSources } from '../engine/documentRecovery';
import { executeCommand, hasCommand } from '../engine/registry';
import { curveFromEndpoints } from '../pcb/arcTuneGeometry';
import { pcbSourceRevision } from '../pcb/dsnSourceSnapshot';
import { assertStraightTrackContactsPreserved } from '../pcb/localRoutingReview';
import { parseSourceLog, resolveRecords } from '../pcb/sourcelog';
import { readRoutingPads } from './localRoutingReview';

interface Point { x: number; y: number }
interface ViaSnapshot { id: string; net: string; x: number; y: number; diameter: number; holeDiameter: number; viaType: number }
interface LineSnapshot { id: string; net: string; layer: number; start: Point; end: Point; width: number }
type ArcSnapshot = LineSnapshot & { sweepDegrees: number };

const COORD_TOLERANCE = 1e-7;

function number(value: unknown, name: string): number {
	if (typeof value !== 'number' || !Number.isFinite(value))
		throw new Error(`${name} 必须是有限数值`);
	return value;
}

function text(value: unknown, name: string): string {
	if (typeof value !== 'string' || !value.trim())
		throw new Error(`${name} 必须是非空文本`);
	return value;
}

function readState(object: any, getter: string, name: string): any {
	if (typeof object?.[getter] !== 'function')
		throw new Error(`${name} 缺少 ${getter} 读取接口`);
	const value = object[getter]();
	if (value === undefined || value === null)
		throw new Error(`${name} 的 ${getter} 读回为空`);
	return value;
}

function same(a: number, b: number): boolean {
	return Math.abs(a - b) <= COORD_TOLERANCE;
}
function nearPoint(a: Point, b: Point, tolerance = COORD_TOLERANCE): boolean {
	return Math.hypot(a.x - b.x, a.y - b.y) <= tolerance;
}
function pointSegmentDistance(point: Point, a: Point, b: Point): number {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const length2 = dx * dx + dy * dy;
	if (length2 <= COORD_TOLERANCE ** 2)
		return Math.hypot(point.x - a.x, point.y - a.y);
	const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length2));
	return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
}

function sourceRecord(source: string, targetUuid: string, type: 'VIA' | 'LINE', id: string): Record<string, any> {
	const parsed = parseSourceLog(source);
	if (parsed.docType.toUpperCase() !== 'PCB' || parsed.uuid !== targetUuid)
		throw new Error('PCB 源码身份与当前目标不一致');
	const record = resolveRecords(parsed, type).get(`${type}\0${id}`);
	if (!record || typeof record.data !== 'object' || record.data === null || Array.isArray(record.data))
		throw new Error(`源码中没有有效的 ${type}/${id} 记录`);
	return record;
}

async function readVias(): Promise<ViaSnapshot[]> {
	if (typeof eda.pcb_PrimitiveVia?.getAll !== 'function')
		throw new Error('当前 SDK 不支持读取过孔');
	const objects = await eda.pcb_PrimitiveVia.getAll();
	if (!Array.isArray(objects))
		throw new Error('过孔列表读回不完整');
	const rows = objects.map((via: any): ViaSnapshot => ({
		id: text(readState(via, 'getState_PrimitiveId', '过孔'), '过孔 ID'),
		net: String(via.getState_Net?.() ?? ''),
		x: number(readState(via, 'getState_X', '过孔'), '过孔 X'),
		y: number(readState(via, 'getState_Y', '过孔'), '过孔 Y'),
		diameter: number(readState(via, 'getState_Diameter', '过孔'), '过孔外径'),
		holeDiameter: number(readState(via, 'getState_HoleDiameter', '过孔'), '过孔孔径'),
		viaType: number(readState(via, 'getState_ViaType', '过孔'), '过孔类型'),
	}));
	if (new Set(rows.map(row => row.id)).size !== rows.length)
		throw new Error('过孔列表包含重复 ID');
	return rows;
}

async function readLines(): Promise<LineSnapshot[]> {
	if (typeof eda.pcb_PrimitiveLine?.getAll !== 'function')
		throw new Error('当前 SDK 不支持读取走线');
	const objects = await eda.pcb_PrimitiveLine.getAll();
	if (!Array.isArray(objects))
		throw new Error('走线列表读回不完整');
	const rows = objects.map((line: any): LineSnapshot => ({
		id: text(readState(line, 'getState_PrimitiveId', '走线'), '走线 ID'),
		net: String(line.getState_Net?.() ?? ''),
		layer: number(readState(line, 'getState_Layer', '走线'), '走线层'),
		start: { x: number(readState(line, 'getState_StartX', '走线'), '走线起点 X'), y: number(readState(line, 'getState_StartY', '走线'), '走线起点 Y') },
		end: { x: number(readState(line, 'getState_EndX', '走线'), '走线终点 X'), y: number(readState(line, 'getState_EndY', '走线'), '走线终点 Y') },
		width: number(readState(line, 'getState_LineWidth', '走线'), '走线线宽'),
	}));
	if (new Set(rows.map(row => row.id)).size !== rows.length)
		throw new Error('走线列表包含重复 ID');
	return rows;
}

async function readArcs(): Promise<ArcSnapshot[]> {
	if (typeof eda.pcb_PrimitiveArc?.getAll !== 'function')
		throw new Error('当前 SDK 不支持读取圆弧，无法排除圆弧接触');
	const objects = await eda.pcb_PrimitiveArc.getAll();
	if (!Array.isArray(objects))
		throw new Error('圆弧列表读回不完整');
	return objects.map((arc: any) => ({
		id: text(readState(arc, 'getState_PrimitiveId', '圆弧'), '圆弧 ID'),
		net: String(arc.getState_Net?.() ?? ''),
		layer: number(readState(arc, 'getState_Layer', '圆弧'), '圆弧层'),
		width: number(readState(arc, 'getState_LineWidth', '圆弧'), '圆弧线宽'),
		start: { x: number(readState(arc, 'getState_StartX', '圆弧'), '圆弧起点 X'), y: number(readState(arc, 'getState_StartY', '圆弧'), '圆弧起点 Y') },
		end: { x: number(readState(arc, 'getState_EndX', '圆弧'), '圆弧终点 X'), y: number(readState(arc, 'getState_EndY', '圆弧'), '圆弧终点 Y') },
		sweepDegrees: number(readState(arc, 'getState_ArcAngle', '圆弧'), '圆弧角度'),
	}));
}

function pointArcDistance(point: Point, arc: ArcSnapshot): number {
	const curve = curveFromEndpoints([arc.start.x, arc.start.y], [arc.end.x, arc.end.y], arc.sweepDegrees);
	const [cx, cy] = curve.center;
	const radius = curve.radius;
	const startAngle = Math.atan2(arc.start.y - cy, arc.start.x - cx);
	const angle = Math.atan2(point.y - cy, point.x - cx);
	const mod = (value: number) => ((value % 360) + 360) % 360;
	const progress = arc.sweepDegrees >= 0 ? mod((angle - startAngle) * 180 / Math.PI) : mod((startAngle - angle) * 180 / Math.PI);
	if (progress <= Math.abs(arc.sweepDegrees) + 1e-9)
		return Math.abs(Math.hypot(point.x - cx, point.y - cy) - radius);
	return Math.min(Math.hypot(point.x - arc.start.x, point.y - arc.start.y), Math.hypot(point.x - arc.end.x, point.y - arc.end.y));
}

function padOuterRadius(pad: { x: number; y: number; shape?: unknown }): number | undefined {
	if (!Array.isArray(pad.shape) || pad.shape.length < 3)
		return undefined;
	const width = Number(pad.shape[1]);
	const height = Number(pad.shape[2]);
	if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
		return undefined;
	// Bounding circle safely covers supported rotated pad outlines; it is intentionally conservative.
	return Math.hypot(width, height) / 2;
}

function assertContext(ctx?: ICommandContext): asserts ctx is ICommandContext & {
	documentTarget: NonNullable<ICommandContext['documentTarget']>;
	assertDocumentTarget: () => Promise<void>;
} {
	if (ctx?.documentTarget?.documentType !== 3 || !ctx.documentTarget.uuid || typeof ctx.documentTarget.parentProjectUuid !== 'string' || !ctx.documentTarget.parentProjectUuid || !ctx.assertDocumentTarget)
		throw new Error('缺少已绑定的当前 PCB 工程和板卡身份，拒绝移孔');
}

async function readSource(ctx: ICommandContext & { documentTarget: NonNullable<ICommandContext['documentTarget']>; assertDocumentTarget: () => Promise<void> }): Promise<string> {
	ctx.stopSignal?.assertActive();
	await ctx.assertDocumentTarget();
	const source = await eda.sys_FileManager.getDocumentSource();
	ctx.stopSignal?.assertActive();
	await ctx.assertDocumentTarget();
	if (typeof source !== 'string' || !source.trim())
		throw new Error('无法读取当前 PCB 完整源码');
	return source;
}

function compareTargetRecords(beforeSource: string, afterSource: string, target: { viaId: string; lines: Array<{ lineId: string; endpoint: 'start' | 'end' }>; next: Point; completedLineIds: string[]; viaMoved: boolean }): { ok: boolean; reason?: string } {
	const before = parseSourceLog(beforeSource);
	const after = parseSourceLog(afterSource);
	if (before.uuid !== after.uuid || before.docType !== after.docType)
		return { ok: false, reason: '文档身份发生变化' };
	const beforeVia = sourceRecord(beforeSource, before.uuid, 'VIA', target.viaId);
	const afterVia = sourceRecord(afterSource, after.uuid, 'VIA', target.viaId);
	const expectedVia = JSON.parse(JSON.stringify(beforeVia.data));
	if (target.viaMoved) {
		expectedVia.centerX = target.next.x;
		expectedVia.centerY = target.next.y;
	}
	if (JSON.stringify(expectedVia) !== JSON.stringify(afterVia.data))
		return { ok: false, reason: `VIA/${target.viaId} 写后源码与预期坐标不一致` };
	for (const line of target.lines) {
		const beforeLine = sourceRecord(beforeSource, before.uuid, 'LINE', line.lineId);
		const afterLine = sourceRecord(afterSource, after.uuid, 'LINE', line.lineId);
		const expected = JSON.parse(JSON.stringify(beforeLine.data));
		if (target.completedLineIds.includes(line.lineId)) {
			if (line.endpoint === 'start') {
				expected.startX = target.next.x;
				expected.startY = target.next.y;
			}
			else {
				expected.endX = target.next.x;
				expected.endY = target.next.y;
			}
		}
		if (JSON.stringify(expected) !== JSON.stringify(afterLine.data))
			return { ok: false, reason: `LINE/${line.lineId} 写后源码与预期端点不一致` };
	}
	const excluded = new Set([`VIA\0${target.viaId}`, ...target.lines.map(line => `LINE\0${line.lineId}`)]);
	const effective = (doc: ReturnType<typeof parseSourceLog>) => {
		const map = new Map<string, any>();
		for (const record of doc.records) {
			if (record.header.type === 'DOCHEAD' || typeof record.header.id !== 'string')
				continue;
			const key = `${record.header.type}\0${record.header.id}`;
			const previous = map.get(key);
			if (!previous || Number(record.header.ticket ?? 0) >= Number(previous.header.ticket ?? 0))
				map.set(key, record);
		}
		return map;
	};
	const left = effective(before);
	const right = effective(after);
	if (left.size !== right.size)
		return { ok: false, reason: '记录数变化' };
	for (const [key, record] of left) {
		const current = right.get(key);
		if (!current)
			return { ok: false, reason: `记录 ${key.replace('\0', '/')} 消失` };
		if (excluded.has(key))
			continue;
		if (JSON.stringify(record.data) !== JSON.stringify(current.data) || record.header.type !== current.header.type || record.header.id !== current.header.id)
			return { ok: false, reason: `非目标记录 ${key.replace('\0', '/')} 被改变` };
	}
	return { ok: true };
}

export function buildLocalViaRepairPlan(input: {
	target: NonNullable<ICommandContext['documentTarget']>;
	source: string;
	params: Record<string, any>;
	vias: ViaSnapshot[];
	lines: LineSnapshot[];
	arcs: ArcSnapshot[];
	pads: Awaited<ReturnType<typeof readRoutingPads>>;
}) {
	const viaId = text(input.params.viaId, 'viaId');
	if (!Array.isArray(input.params.traceIds) || input.params.traceIds.length < 1 || input.params.traceIds.length > 2
		|| input.params.traceIds.some((id: unknown) => typeof id !== 'string' || !id.trim())
		|| new Set(input.params.traceIds).size !== input.params.traceIds.length) {
		throw new Error('traceIds 必须是 1–2 个不同的直线图元 ID；同层分支不支持');
	}
	const traceIds = input.params.traceIds as string[];
	const net = text(input.params.net, 'net');
	const old = { x: number(input.params.oldX, 'oldX'), y: number(input.params.oldY, 'oldY') };
	const next = { x: number(input.params.newX, 'newX'), y: number(input.params.newY, 'newY') };
	if (nearPoint(old, next))
		throw new Error('新坐标与旧坐标相同；无需移孔');
	const revision = input.params.expectedRevision;
	if (typeof revision !== 'string' || !revision)
		throw new Error('必须提供当前 PCB 修订');
	const viaRecord = sourceRecord(input.source, input.target.uuid, 'VIA', viaId);
	const via = input.vias.find(item => item.id === viaId);
	const lines = traceIds.map((id) => {
		const line = input.lines.find(item => item.id === id);
		if (!line || input.lines.filter(item => item.id === id).length !== 1)
			throw new Error(`目标走线 ${id} 未能唯一读回`);
		const lineRecord = sourceRecord(input.source, input.target.uuid, 'LINE', id);
		if (line.net !== net || lineRecord.data.netName !== net)
			throw new Error(`走线 ${id} 与请求网络不一致，拒绝修改`);
		return { line, lineRecord };
	});
	if (!via)
		throw new Error('目标过孔未能从 SDK 唯一读回');
	if (input.vias.filter(item => item.id === viaId).length !== 1)
		throw new Error('目标过孔 ID 不唯一');
	if (via.net !== net || viaRecord.data.netName !== net)
		throw new Error('过孔与请求网络不一致，拒绝修改');
	if (via.viaType !== 0)
		throw new Error('首版只支持普通通孔；盲埋孔和特殊孔不支持');
	if (!same(via.x, old.x) || !same(via.y, old.y))
		throw new Error('旧坐标与过孔当前读回不一致');
	if (![viaRecord.data.centerX, viaRecord.data.centerY, viaRecord.data.viaDiameter, viaRecord.data.holeDiameter].every(value => typeof value === 'number' && Number.isFinite(value))
		|| !same(viaRecord.data.centerX, via.x) || !same(viaRecord.data.centerY, via.y)
		|| !same(viaRecord.data.viaDiameter, via.diameter) || !same(viaRecord.data.holeDiameter, via.holeDiameter)
		|| viaRecord.data.viaType !== 'NORMAL') {
		throw new Error('过孔 SDK 读回与 PCB 源码的位置、尺寸或类型不一致');
	}
	const plannedLines = lines.map(({ line, lineRecord }) => {
		if (JSON.stringify({ start: line.start, end: line.end }) !== JSON.stringify({ start: { x: Number(lineRecord.data.startX), y: Number(lineRecord.data.startY) }, end: { x: Number(lineRecord.data.endX), y: Number(lineRecord.data.endY) } }))
			throw new Error(`目标走线 ${line.id} 的 SDK 读回与 PCB 源码不一致`);
		const startHit = nearPoint(line.start, old);
		const endHit = nearPoint(line.end, old);
		if (startHit === endHit)
			throw new Error(`目标走线 ${line.id} 必须恰有一个端点接触旧过孔坐标`);
		if (Math.hypot(line.end.x - line.start.x, line.end.y - line.start.y) <= COORD_TOLERANCE)
			throw new Error(`目标走线 ${line.id} 长度为零`);
		return { line, endpoint: startHit ? 'start' as const : 'end' as const };
	});
	if (new Set(plannedLines.map(item => item.line.layer)).size !== plannedLines.length)
		throw new Error('每个铜层最多允许一条端点线路；同层分支需人工处理');
	// Screen the whole via copper disk so off-center branches touching the annulus are also rejected.
	const touchingLines = input.lines.filter(item => pointSegmentDistance(old, item.start, item.end) - (via.diameter + item.width) / 2 <= COORD_TOLERANCE);
	if (touchingLines.length !== plannedLines.length || plannedLines.some(item => !touchingLines.some(line => line.id === item.line.id)))
		throw new Error(`旧过孔坐标接触 ${touchingLines.length} 条走线，但目标只列了 ${plannedLines.length} 条；接触关系不明确`);
	const otherViasAtDestination = input.vias.filter(item => item.id !== viaId && Math.hypot(item.x - next.x, item.y - next.y) <= (via.diameter + item.diameter) / 2);
	if (otherViasAtDestination.length)
		throw new Error(`新位置与其他过孔可能重叠：${otherViasAtDestination.map(item => item.id).join(', ')}`);
	const overlappingOldVias = input.vias.filter(item => item.id !== viaId && Math.hypot(item.x - old.x, item.y - old.y) <= (via.diameter + item.diameter) / 2 + COORD_TOLERANCE);
	if (overlappingOldVias.length)
		throw new Error(`旧过孔导体区域与其他过孔重叠：${overlappingOldVias.map(item => item.id).join(', ')}`);
	const targetIds = new Set(traceIds);
	for (const item of input.lines.filter(item => !targetIds.has(item.id))) {
		const clearance = pointSegmentDistance(next, item.start, item.end) - via.diameter / 2 - item.width / 2;
		if (clearance <= COORD_TOLERANCE)
			throw new Error(`新位置与走线 ${item.id} 的外径/线宽轮廓相交或接触；拒绝写入`);
	}
	for (const arc of input.arcs) {
		const oldDistance = pointArcDistance(old, arc) - (via.diameter + arc.width) / 2;
		if (oldDistance <= COORD_TOLERANCE)
			throw new Error(`原过孔导体区域还接触圆弧 ${arc.id}；分支关系不明确`);
		const clearance = pointArcDistance(next, arc) - via.diameter / 2 - arc.width / 2;
		if (clearance <= COORD_TOLERANCE)
			throw new Error(`新位置与圆弧 ${arc.id} 的外径/线宽轮廓相交或接触；拒绝写入`);
	}
	for (const pad of input.pads) {
		const radius = padOuterRadius(pad);
		if (radius === undefined) {
			if (Math.hypot(pad.x - next.x, pad.y - next.y) <= 100 + via.diameter / 2)
				throw new Error(`焊盘 ${pad.id} 位于新位置附近但形状不可读，无法确认避让；拒绝写入`);
			continue;
		}
		if (Math.hypot(pad.x - next.x, pad.y - next.y) - radius - via.diameter / 2 <= COORD_TOLERANCE)
			throw new Error(`新位置与焊盘 ${pad.id} 的保守外接圆相交或接触；拒绝写入`);
		if (Math.hypot(pad.x - old.x, pad.y - old.y) - radius - via.diameter / 2 <= COORD_TOLERANCE)
			throw new Error(`旧过孔与焊盘 ${pad.id} 接触，原有电气连接不止所列走线；拒绝移孔`);
	}
	const obstacleTraces = [...input.lines.filter(item => !targetIds.has(item.id)), ...input.arcs];
	for (const { line, endpoint } of plannedLines) {
		const farEnd = line[endpoint === 'start' ? 'end' : 'start'];
		if (nearPoint(farEnd, next))
			throw new Error(`过孔新位置会将走线 ${line.id} 缩成零长度，未写入`);
		const circles = input.vias.filter(item => item.id !== viaId)
			.map(({ id, net, x, y, diameter }) => ({ id, net, x, y, radius: diameter / 2 }));
		const rectangularPads: typeof input.pads = [];
		for (const pad of input.pads) {
			if (pad.layer !== 12 && pad.layer !== line.layer)
				continue;
			if (Array.isArray(pad.shape) && pad.shape[0] === 'RECT') {
				rectangularPads.push(pad);
				continue;
			}
			const radius = padOuterRadius(pad);
			if (radius !== undefined)
				circles.push({ id: pad.id, net: pad.net, x: pad.x, y: pad.y, radius });
		}
		assertStraightTrackContactsPreserved({ before: line, after: { ...line, [endpoint]: next }, traces: obstacleTraces, circles, rectangularPads });
	}
	return { viaId, traceIds, net, old, next, revision, via, lines: plannedLines };
}

async function run(params: Record<string, any>, ctx?: ICommandContext) {
	assertContext(ctx);
	const allowed = new Set(['viaId', 'traceIds', 'net', 'oldX', 'oldY', 'newX', 'newY', 'expectedRevision', 'dryRun', '__docUuid', '__projectUuid', '__tabId', '_timeoutMs']);
	const extra = Object.keys(params).filter(key => !allowed.has(key));
	if (extra.length)
		throw new Error(`不支持的参数：${extra.join(', ')}`);
	if (params.__docUuid !== undefined && params.__docUuid !== ctx.documentTarget.uuid)
		throw new Error('__docUuid 与绑定 PCB 不一致');
	if (params.__projectUuid !== undefined && params.__projectUuid !== ctx.documentTarget.parentProjectUuid)
		throw new Error('__projectUuid 与绑定工程不一致');
	if (params.__tabId !== undefined && params.__tabId !== ctx.documentTarget.tabId)
		throw new Error('__tabId 与绑定页签不一致');
	if (params.dryRun !== undefined && typeof params.dryRun !== 'boolean')
		throw new Error('dryRun 必须是布尔值');
	const source = await readSource(ctx);
	const [vias, lines, arcs, pads, revision] = await Promise.all([readVias(), readLines(), readArcs(), readRoutingPads(), pcbSourceRevision(source, ctx.documentTarget.uuid)]);
	await ctx.assertDocumentTarget();
	if (params.dryRun === false && (typeof params.expectedRevision !== 'string' || !params.expectedRevision))
		throw new Error('执行前必须先预览并回传 expectedRevision');
	if (params.expectedRevision !== undefined && params.expectedRevision !== revision)
		throw new Error('expectedRevision 已过期；重新预览当前 PCB 后再执行');
	const plan = buildLocalViaRepairPlan({ target: ctx.documentTarget, source, params: { ...params, expectedRevision: revision }, vias, lines, arcs, pads });
	const afterPreflight = await readSource(ctx);
	if (await pcbSourceRevision(afterPreflight, ctx.documentTarget.uuid) !== revision)
		throw new Error('预检期间 PCB 已改变；请重新预览，未写入');
	const preview = {
		target: ctx.documentTarget,
		revision,
		operation: 'move-one-via-and-its-same-net-straight-line-endpoints',
		via: { id: plan.via.id, net: plan.via.net, from: plan.old, to: plan.next, diameter: plan.via.diameter, holeDiameter: plan.via.holeDiameter },
		lines: plan.lines.map(({ line, endpoint }) => ({ id: line.id, net: line.net, layer: line.layer, from: line[endpoint], to: plan.next, width: line.width, endpoint })),
		checks: {
			targetBoundToProjectAndPcb: true,
			sourceRevisionCurrent: true,
			sameNet: true,
			uniqueStraightEndpointContact: true,
			otherLinesAndArcsDoNotTouchOldVia: true,
			destinationLineArcViaAndPadBoundingScreen: true,
			wholeTrackContactsCheckedForSupportedGeometry: true,
		},
		limitations: ['写入分步执行。中断可能暂时断开目标网络。先查现状，需要恢复时使用写前备份。', '走线与实心矩形焊盘按旋转和圆角外形核对；过孔与焊盘及其他基础焊盘形状仍用外接圆筛查。实填铜、板框和完整设计规则间距仍需检查。写后运行 DRC，保存并重开复核。'],
	};
	if (params.dryRun !== false)
		return { ...preview, dryRun: true, written: false };
	if (!hasCommand('pcb.sourceCheckpoint') || !hasCommand('pcb.modifyLine') || !hasCommand('pcb.modifyVia'))
		throw new Error('缺少已注册的源码备份或修改指令；未写入');
	ctx.stopSignal?.assertActive();
	await ctx.assertDocumentTarget();
	const pinnedTarget = { __docUuid: ctx.documentTarget.uuid, __projectUuid: ctx.documentTarget.parentProjectUuid, ...(typeof ctx.documentTarget.tabId === 'string' ? { __tabId: ctx.documentTarget.tabId } : {}) };
	const checkpoint = await executeCommand({ cmd: 'pcb.sourceCheckpoint', params: { ...pinnedTarget, note: `移孔补线前备份 VIA ${plan.viaId} / LINE ${plan.traceIds.join(',')}` } }, ctx);
	if (!checkpoint.ok || checkpoint.data?.verified !== true)
		throw new Error('移孔前源码备份未能按 ID 读回核验；未写入');
	const backupId = checkpoint.data.backupId;
	const beforeSource = await readSource(ctx);
	if (await pcbSourceRevision(beforeSource, ctx.documentTarget.uuid) !== revision)
		throw new Error(`建立备份后 PCB 修订已变化；未写入。备份 ${backupId} 已保留`);
	let lastVerifiedSource = beforeSource;
	const completedLineIds: string[] = [];
	try {
		const lineRequests = plan.lines.map(({ line, endpoint }) => ({ cmd: 'pcb.modifyLine', params: { ...pinnedTarget, ...(endpoint === 'start'
			? { primitiveId: line.id, startX: plan.next.x, startY: plan.next.y }
			: { primitiveId: line.id, endX: plan.next.x, endY: plan.next.y }) } }));
		for (const request of [...lineRequests, { cmd: 'pcb.modifyVia', params: { ...pinnedTarget, primitiveId: plan.viaId, x: plan.next.x, y: plan.next.y } }]) {
			ctx.stopSignal?.assertActive();
			await ctx.assertDocumentTarget();
			const liveSource = await readSource(ctx);
			if (!compareDocumentSources(lastVerifiedSource, liveSource).equal)
				throw new Error('写入步骤间 PCB 源码发生非预期变化；保留现场，不自动撤销或重试');
			const result = await executeCommand(request, ctx);
			if (!result.ok)
				throw new Error(`${request.cmd} 失败或结果不确定；保留现场，不自动撤销或重试：${result.error.message}`);
			lastVerifiedSource = await readSource(ctx);
			if (request.cmd === 'pcb.modifyLine')
				completedLineIds.push(String(request.params.primitiveId));
			const intermediate = compareTargetRecords(beforeSource, lastVerifiedSource, { viaId: plan.viaId, lines: plan.lines.map(({ line, endpoint }) => ({ lineId: line.id, endpoint })), next: plan.next, completedLineIds, viaMoved: request.cmd === 'pcb.modifyVia' });
			if (!intermediate.ok)
				throw new Error(`第 ${request.cmd} 步读回超出预期（${intermediate.reason}）；停止后续写入`);
		}
		ctx.stopSignal?.assertActive();
		await ctx.assertDocumentTarget();
		const finalSource = await readSource(ctx);
		const sourceCheck = compareTargetRecords(beforeSource, finalSource, { viaId: plan.viaId, lines: plan.lines.map(({ line, endpoint }) => ({ lineId: line.id, endpoint })), next: plan.next, completedLineIds, viaMoved: true });
		if (!sourceCheck.ok)
			throw new Error(`目标图元已写入候选，但源码差异核对失败（${sourceCheck.reason}）；现场保留，请先读回，不要重试`);
		const [afterVias, afterLines] = await Promise.all([readVias(), readLines()]);
		const afterVia = afterVias.find(item => item.id === plan.viaId);
		const viaReadback = afterVia && afterVia.net === plan.net && same(afterVia.x, plan.next.x) && same(afterVia.y, plan.next.y);
		const lineReadback = plan.lines.every(({ line, endpoint }) => {
			const current = afterLines.find(item => item.id === line.id);
			return current && current.net === plan.net && nearPoint(current[endpoint], plan.next);
		});
		if (!viaReadback || !lineReadback)
			throw new Error('写入后 SDK 读回未确认过孔与全部走线端点同时到位；结果未知，保留现场，不重试');
		await ctx.assertDocumentTarget();
		return { ...preview, dryRun: false, written: true, backupId, completedLineIds, sourceDifferenceVerified: true, sdkReadbackVerified: true, saved: false, atomic: false };
	}
	catch (error) {
		throw new Error(`${error instanceof Error ? error.message : String(error)}。已完成走线端点=${completedLineIds.join(',') || '无'}；过孔或后续修改可能部分生效。备份 ${backupId} 已保留，请先重新读取板卡，不要重试。`, { cause: { partial: true, retryable: false, completedLineIds, backupId, command: 'pcb.repairViaEndpoint' } });
	}
}

export const localViaRepairCommands: ICommandDef[] = [{
	name: 'pcb.repairViaEndpoint',
	summary: '预览或移动单个普通通孔，并同步移动每个铜层唯一同网直线的端点；默认只预演，不自动删线或造折线',
	params: [
		{ name: 'viaId', type: 'string', required: true, description: '当前 PCB 中现有通孔的图元 ID' },
		{ name: 'traceIds', type: 'string[]', required: true, description: '连接该过孔的同网直线 ID；最多一条/每铜层，最多两层；没有线路中部接触和同层分支' },
		{ name: 'net', type: 'string', required: true, description: '过孔和直线读回的网络名' },
		{ name: 'oldX', type: 'number', required: true, description: '当前过孔 X 坐标（mil），用于防止选错对象' },
		{ name: 'oldY', type: 'number', required: true, description: '当前过孔 Y 坐标（mil），用于防止选错对象' },
		{ name: 'newX', type: 'number', required: true, description: '新 X 坐标（mil）' },
		{ name: 'newY', type: 'number', required: true, description: '新 Y 坐标（mil）' },
		{ name: 'expectedRevision', type: 'string', description: '写入时必填；使用预览返回的 PCB 源修订，防止过期操作' },
		{ name: 'dryRun', type: 'boolean', description: '默认 true；设为 false 才写入' },
	],
	returns: '预览返回绑定目标、源修订、过孔与线端点变化及检查范围；执行返回写前备份、源码与 SDK 读回状态。写入按顺序执行，不保证原子性；写后未保存且不运行 DRC。',
	example: { cmd: 'pcb.repairViaEndpoint', params: { viaId: 'VIA_ID', traceIds: ['LINE_TOP', 'LINE_BOTTOM'], net: 'N1', oldX: 100, oldY: 100, newX: 150, newY: 120, expectedRevision: '预览返回值', dryRun: false } },
	handler: run,
}];
