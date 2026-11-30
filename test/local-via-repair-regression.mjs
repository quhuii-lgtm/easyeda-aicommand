import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { resolve } from 'node:path';
import process from 'node:process';
import { build } from 'esbuild';

async function main() {
	const root = resolve(import.meta.dirname, '..');
	const built = await build({
		stdin: {
			contents: 'export { buildLocalViaRepairPlan, localViaRepairCommands } from \'../src/commands/localViaRepair.ts\'; export { executeCommand, registerCommand } from \'../src/engine/registry.ts\'',
			resolveDir: resolve(root, 'test'),
			sourcefile: 'local-via-repair-entry.ts',
		},
		bundle: true,
		platform: 'node',
		format: 'esm',
		write: false,
		target: 'node24',
	});
	const { buildLocalViaRepairPlan, localViaRepairCommands, executeCommand, registerCommand } = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);

	const uuid = 'fixture-pcb-uuid';
	function sourceFor({ extraLine = false, wrongNet = false, lineStartX = 100, branchStartX = 100, branchStartY = 100 } = {}) {
		const lines = [
			['LTOP', 'N1', 1, 100, 100, 300, 100],
			['LBOTTOM', 'N1', 2, 100, 100, 250, 180],
		];
		if (extraLine)
			lines.push(['LBRANCH', 'N1', 1, branchStartX, branchStartY, 160, 150]);
		return [
			`${JSON.stringify({ type: 'DOCHEAD', ticket: 0 })}||${JSON.stringify({ docType: 'PCB', uuid })}|`,
			`${JSON.stringify({ type: 'VIA', id: 'V1', ticket: 1 })}||${JSON.stringify({ netName: 'N1', centerX: 100, centerY: 100, viaDiameter: 24, holeDiameter: 12, viaType: 'NORMAL' })}|`,
			...lines.map(([id, net, layerId, startX, startY, endX, endY], index) => `${JSON.stringify({ type: 'LINE', id, ticket: index + 2 })}||${JSON.stringify({ netName: wrongNet && id === 'LBOTTOM' ? 'N2' : net, layerId, width: 10, startX: id === 'LTOP' ? lineStartX : startX, startY, endX, endY })}|`),
		].join('\n');
	}
	const target = { documentType: 3, uuid, parentProjectUuid: 'fixture-project' };
	const vias = [{ id: 'V1', net: 'N1', x: 100, y: 100, diameter: 24, holeDiameter: 12, viaType: 0 }];
	const lines = [
		{ id: 'LTOP', net: 'N1', layer: 1, width: 10, start: { x: 100, y: 100 }, end: { x: 300, y: 100 } },
		{ id: 'LBOTTOM', net: 'N1', layer: 2, width: 10, start: { x: 100, y: 100 }, end: { x: 250, y: 180 } },
	];
	const pads = [
		{ id: 'P1', net: 'N1', layer: 1, x: 300, y: 100, rotation: 0, shape: ['ELLIPSE', 20, 20], hole: null, special: [] },
		{ id: 'P2', net: 'N1', layer: 2, x: 250, y: 180, rotation: 0, shape: ['ELLIPSE', 20, 20], hole: null, special: [] },
	];
	const params = { viaId: 'V1', traceIds: ['LTOP', 'LBOTTOM'], net: 'N1', oldX: 100, oldY: 100, newX: 100, newY: 160, expectedRevision: 'fixture-revision' };
	const base = { target, source: sourceFor(), params, vias, lines, arcs: [], pads };

	const plan = buildLocalViaRepairPlan(base);
	assert.equal(plan.lines.length, 2, 'through via may carry one straight route on each of two layers');
	assert.deepEqual(plan.lines.map(row => row.endpoint), ['start', 'start']);
	assert.deepEqual(plan.next, { x: 100, y: 160 });

	assert.throws(() => buildLocalViaRepairPlan({ ...base, params: { ...params, net: 'N2' } }), /网络不一致/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, source: sourceFor({ wrongNet: true }) }), /网络不一致/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, source: sourceFor({ extraLine: true, branchStartX: 112, branchStartY: 112 }), lines: [...lines, { id: 'LBRANCH', net: 'N1', layer: 1, width: 10, start: { x: 112, y: 112 }, end: { x: 160, y: 150 } }] }), /只列了 2 条/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, source: sourceFor({ extraLine: true }), params: { ...params, traceIds: ['LTOP', 'LBRANCH'] }, lines: [...lines, { id: 'LBRANCH', net: 'N1', layer: 1, width: 10, start: { x: 100, y: 100 }, end: { x: 160, y: 150 } }] }), /每个铜层最多/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, source: sourceFor({ lineStartX: 90 }), lines: [{ ...lines[0], start: { x: 90, y: 100 }, end: { x: 300, y: 100 } }, lines[1]] }), /必须恰有一个端点/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, params: { ...params, newX: null } }), /有限数值/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, vias: [{ ...vias[0], viaType: 1 }] }), /普通通孔/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, lines: [...lines, { id: 'BLOCK', net: 'N2', layer: 2, width: 20, start: { x: 60, y: 160 }, end: { x: 140, y: 160 } }] }), /外径\/线宽轮廓/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, lines: [...lines, { id: 'MIDSPAN', net: 'N2', layer: 1, width: 10, start: { x: 200, y: 125 }, end: { x: 200, y: 145 } }] }), /新路径会接触 MIDSPAN/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, { ...pads[0], id: 'EXISTING_TAP', x: 200, y: 100 }] }), /新路径会断开与 EXISTING_TAP/);
	const rectangle = { ...pads[0], id: 'RECT_TAP', x: 200, y: 95, shape: ['RECT', 80, 20] };
	assert.throws(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, rectangle] }), /会断开与 RECT_TAP/);
	assert.doesNotThrow(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, { ...rectangle, y: 79 }] }),
		'a rectangle actually clear of both routes must not block because of its bounding circle');
	assert.doesNotThrow(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, { ...rectangle, x: 300, y: 100, rotation: 45, shape: ['RECT', 60, 24, 60] }] }),
		'a rotated rounded rectangle stays attached where both paths reach its copper');
	assert.throws(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, { ...rectangle, hole: ['ROUND', 12] }] }), /RECT_TAP 的实际接触无法核对/);
	assert.throws(() => buildLocalViaRepairPlan({ ...base, pads: [...pads, { ...rectangle, y: 79, special: [[1, 1, ['RECT', 80, 50]]] }] }), /RECT_TAP 的实际接触无法核对/);

	let liveSource = base.source;
	const writes = [];
	function getters(values) {
		return Object.fromEntries(Object.entries(values).map(([key, value]) => [`getState_${key}`, () => value]));
	}
	globalThis.eda = {
		dmt_SelectControl: { getCurrentDocumentInfo: async () => ({ ...target, tabId: 'fixture-tab' }) },
		sys_FileManager: { getDocumentSource: async () => liveSource },
		pcb_PrimitiveVia: { getAll: async () => [getters({ PrimitiveId: 'V1', Net: 'N1', X: 100, Y: 100, Diameter: 24, HoleDiameter: 12, ViaType: 0 })] },
		pcb_PrimitiveLine: { getAll: async () => lines.map(line => getters({ PrimitiveId: line.id, Net: line.net, Layer: line.layer, StartX: line.start.x, StartY: line.start.y, EndX: line.end.x, EndY: line.end.y, LineWidth: line.width })) },
		pcb_PrimitiveArc: { getAll: async () => [] },
		pcb_PrimitivePad: { getAll: async () => [] },
		pcb_PrimitiveComponent: { getAll: async () => [] },
	};
	for (const command of localViaRepairCommands)
		registerCommand(command);
	registerCommand({ name: 'pcb.sourceCheckpoint', handler: async () => ({ verified: true, backupId: 'test-backup' }) });
	registerCommand({
		name: 'pcb.modifyLine',
		handler: async ({ primitiveId, startX, startY }) => {
			writes.push(primitiveId);
			if (primitiveId === 'LBOTTOM')
				throw new Error('second line write fails');
			liveSource = liveSource.split('\n').map(row => row.includes('"id":"LTOP"')
				? row.replace('"startX":100,"startY":100', `"startX":${startX},"startY":${startY}`)
				: row).join('\n');
		},
	});
	registerCommand({
		name: 'pcb.modifyVia',
		handler: async () => {
			writes.push('V1');
		},
	});
	const { expectedRevision: _assertedRevision, ...request } = params;
	const preview = await executeCommand({ cmd: 'pcb.repairViaEndpoint', params: request });
	assert.equal(preview.ok, true, preview.error?.message);
	const partial = await executeCommand({ cmd: 'pcb.repairViaEndpoint', params: { ...request, dryRun: false, expectedRevision: preview.data.revision } });
	assert.equal(partial.ok, false);
	assert.deepEqual(writes, ['LTOP', 'LBOTTOM']);
	assert.match(partial.error.message, /test-backup/);
	assert.match(partial.error.message, /second line write fails/);
	assert.match(liveSource, /"id":"V1".*"centerX":100,"centerY":100/);

	console.log('PASS local via repair preflight binds source IDs, supports two layer endpoints and rejects stale, mismatched, branched or colliding contacts');
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
