import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { build } from 'esbuild';

async function main() {
	const built = await build({
		stdin: { contents: 'export { lookupDfmCoordinate } from \'../src/commands/dfmCoordinateLookup.ts\'', resolveDir: import.meta.dirname, sourcefile: 'dfm-coordinate-lookup-entry.ts' },
		bundle: true,
		platform: 'node',
		format: 'esm',
		write: false,
		target: 'node24',
	});
	const { lookupDfmCoordinate } = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);

	const target = { documentType: 3, uuid: 'pcb-a', parentProjectUuid: 'project-a', tabId: 'tab-a' };
	const originalFinding = { code: 'MASK-01', message: 'original wording', coordinate: { x: 100, y: 200 }, metadata: ['keep', 0] };
	const originalCopy = structuredClone(originalFinding);
	const row = (type, id, data) => `${JSON.stringify({ type, id })}||${JSON.stringify(data)}|`;
	let activeUuid = target.uuid;
	let projectUuid = target.parentProjectUuid;
	let sourceRevision = '10';
	let mutateDuringTracks = false;
	let manyPads = null;

	function getter(values) {
		return Object.fromEntries(Object.entries(values).map(([name, value]) => [`getState_${name}`, () => value]));
	}
	function sourceFor(uuid, revision) {
		return [
			row('DOCHEAD', 'head', { docType: 'PCB', uuid }),
			row('TRACK', 'revision-track', { width: revision }),
		].join('\n');
	}
	const pin = (id, number, x, y, layer = 1, net = 'N1') => getter({ PrimitiveId: id, PadNumber: number, Layer: layer, X: x, Y: y, Net: net });
	const line = (id, y, layer = 1) => getter({ PrimitiveId: id, Layer: layer, StartX: 80, StartY: y, EndX: 130, EndY: y, LineWidth: 8, Net: 'N2' });
	const via = (id, x, y) => getter({ PrimitiveId: id, X: x, Y: y, Diameter: 24, HoleDiameter: 12, ViaType: 0, Net: 'N3' });
	const component = getter({ PrimitiveId: 'cmp-u1', Designator: 'U1' });
	globalThis.eda = {
		dmt_SelectControl: { getCurrentDocumentInfo: async () => ({ ...target, documentType: activeUuid === target.uuid ? 3 : 3, uuid: activeUuid }) },
		dmt_Project: { getCurrentProjectInfo: async () => ({ uuid: projectUuid, data: [{ pcb: { uuid: target.uuid } }] }) },
		sys_FileManager: { getDocumentSource: async () => sourceFor(activeUuid, sourceRevision) },
		pcb_Layer: { getAllLayers: async () => [
			{ id: 1, name: 'Top Layer', type: 'SIGNAL', layerStatus: 1 },
			{ id: 2, name: 'Bottom Layer', type: 'SIGNAL', layerStatus: 1 },
			{ id: 3, name: 'Top Silkscreen', type: 'DOCUMENT', layerStatus: 1 },
		] },
		pcb_PrimitiveComponent: {
			getAll: async () => [component],
			getAllPinsByPrimitiveId: async (id) => {
				assert.equal(id, 'cmp-u1');
				if (manyPads)
					return manyPads;
				return [pin('pad-far', '1', 108, 200), pin('pad-near', '2', 101, 200), pin('pad-other-layer', '3', 100, 201, 2), getter({ PrimitiveId: 'pad-partial', Layer: 1, X: 103, Y: 200 })];
			},
		},
		pcb_PrimitiveLine: { getAll: async () => {
			if (mutateDuringTracks)
				sourceRevision = '11';
			return [line('track-1', 206), line('track-other-layer', 200, 2)];
		} },
		pcb_PrimitiveVia: { getAll: async () => [via('via-near', 102, 200), via('via-far', 400, 400)] },
	};
	const ctx = {
		documentTarget: target,
		assertDocumentTarget: async () => {
			if (activeUuid !== target.uuid)
				throw new Error('wrong focused PCB');
			if (projectUuid !== target.parentProjectUuid)
				throw new Error('wrong focused project');
		},
	};
	const params = { originalFinding, coordinate: { x: 100, y: 200 }, layerId: 1, radiusMil: 50 };

	const result = await lookupDfmCoordinate(params, ctx);
	assert.deepEqual(result.originalFinding, originalCopy, 'source DFM row is passed through without mutation');
	assert.deepEqual(originalFinding, originalCopy);
	assert.equal(result.revision.status, 'current');
	assert.equal(result.target.uuid, 'pcb-a');
	assert.equal(result.physicalLayer.name, 'Top Layer');
	assert.deepEqual(result.candidates.items.filter(item => item.kind === 'pad').map(item => item.primitiveId), ['pad-near', 'pad-partial', 'pad-far']);
	assert.deepEqual(result.candidates.items.filter(item => item.kind === 'track').map(item => item.primitiveId), ['track-1']);
	assert.deepEqual(result.candidates.items.filter(item => item.kind === 'via').map(item => item.primitiveId), ['via-near']);
	assert.equal(result.candidates.items.find(item => item.primitiveId === 'pad-near').designator, 'U1');
	assert.equal(result.candidates.items.find(item => item.primitiveId === 'pad-near').padNumber, '2');
	assert.equal(result.candidates.items.find(item => item.primitiveId === 'pad-partial').padNumber, null, 'missing optional pad number is reported as unavailable, not thrown');
	assert.equal(result.candidates.items.find(item => item.primitiveId === 'track-1').distanceMil, 6);
	assert.equal(result.attribution.uniqueSourceObjectVerified, false);
	assert.equal(result.attribution.reportCoordinateSourceIdentityVerified, false, 'matching a board revision does not authenticate the official report coordinate');
	assert.equal(result.candidates.items.find(item => item.primitiveId === 'track-1').distanceDefinition.includes('不等于铜边净距'), true);
	assert.equal(result.coverage.vias.includes('unknown'), true);

	await assert.rejects(lookupDfmCoordinate({ ...params, layerId: 3 }, ctx), /不是可确认的物理铜层/);
	await assert.rejects(lookupDfmCoordinate({ ...params, radiusMil: 0 }, ctx), /必须大于 0/);
	const broadSearch = await lookupDfmCoordinate({ ...params, radiusMil: 5000 }, ctx);
	assert.equal(broadSearch.search.radiusMil, 5000, 'finite search radius has no arbitrary board-size ceiling');
	await assert.rejects(lookupDfmCoordinate({ ...params, expectedRevision: '0'.repeat(64) }, ctx), /修订已变化/);

	activeUuid = 'wrong-pcb';
	await assert.rejects(lookupDfmCoordinate(params, ctx), /wrong focused PCB|源码身份/);
	activeUuid = target.uuid;
	projectUuid = 'wrong-project';
	await assert.rejects(lookupDfmCoordinate(params, ctx), /wrong focused project|目标工程不一致/);
	projectUuid = target.parentProjectUuid;

	const api = globalThis.eda;
	const savedLineGetter = api.pcb_PrimitiveLine.getAll;
	const savedViaGetter = api.pcb_PrimitiveVia.getAll;
	api.pcb_PrimitiveLine.getAll = undefined;
	api.pcb_PrimitiveVia.getAll = undefined;
	const missingCategories = await lookupDfmCoordinate(params, ctx);
	assert.equal(missingCategories.coverage.readStatus.tracks.status, 'unknown');
	assert.equal(missingCategories.coverage.readStatus.vias.status, 'unknown');
	api.pcb_PrimitiveLine.getAll = savedLineGetter;
	api.pcb_PrimitiveVia.getAll = savedViaGetter;

	const savedComponents = api.pcb_PrimitiveComponent.getAll;
	const savedPins = api.pcb_PrimitiveComponent.getAllPinsByPrimitiveId;
	api.pcb_PrimitiveComponent.getAll = async () => [component, getter({ PrimitiveId: 'cmp-u2', Designator: 'U2' })];
	api.pcb_PrimitiveComponent.getAllPinsByPrimitiveId = async (id) => {
		if (id === 'cmp-u2')
			throw new Error('U2 pin read failed');
		return savedPins(id);
	};
	const partial = await lookupDfmCoordinate(params, ctx);
	assert.equal(partial.coverage.readStatus.pads.status, 'partial');
	assert.equal(partial.candidates.byKind.pads, 3);
	assert.equal(partial.candidates.byKind.tracks, 1);
	assert.equal(partial.candidates.byKind.vias, 1);
	assert.match(partial.coverage.objectIssues.find(issue => issue.objectId === 'cmp-u2').reason, /U2 pin read failed/);
	mutateDuringTracks = true;
	await assert.rejects(lookupDfmCoordinate(params, ctx), /修订发生变化/);
	mutateDuringTracks = false;
	sourceRevision = '10';
	api.pcb_PrimitiveLine.getAll = async () => null;
	api.pcb_PrimitiveVia.getAll = async () => { throw new Error('via list read failed'); };
	const categories = await lookupDfmCoordinate(params, ctx);
	assert.equal(categories.coverage.readStatus.tracks.status, 'unknown');
	assert.equal(categories.coverage.readStatus.vias.status, 'unknown');
	assert.equal(categories.candidates.byKind.pads, 3);
	api.pcb_PrimitiveLine.getAll = savedLineGetter;
	api.pcb_PrimitiveVia.getAll = savedViaGetter;
	api.pcb_PrimitiveComponent.getAllPinsByPrimitiveId = async (id) => {
		if (id !== 'cmp-u2')
			return savedPins(id);
		activeUuid = 'wrong-pcb';
		throw new Error('pin read failed after focus change');
	};
	await assert.rejects(lookupDfmCoordinate(params, ctx), /wrong focused PCB|焦点/);
	activeUuid = target.uuid;
	api.pcb_PrimitiveComponent.getAll = savedComponents;
	api.pcb_PrimitiveComponent.getAllPinsByPrimitiveId = savedPins;

	manyPads = Array.from({ length: 25 }, (_, index) => pin(`pad-${index}`, String(index), 100 + index, 200));
	const truncated = await lookupDfmCoordinate({ ...params, radiusMil: 100 }, ctx);
	assert.equal(truncated.candidates.truncated, true);
	assert.equal(truncated.candidates.byKind.pads, 20);
	assert.equal(truncated.candidates.totalWithinRadius, 27);
	manyPads = null;

	mutateDuringTracks = true;
	await assert.rejects(lookupDfmCoordinate(params, ctx), /修订发生变化/);

	console.log('PASS target project/PCB binding, stale revision rejection, copper-layer validation, bounded ranked candidates, and unchanged original DFM finding');
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
