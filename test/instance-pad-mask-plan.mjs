import assert from 'node:assert/strict';
import { build } from 'esbuild';

const bundle = await build({ stdin: { contents: `export { getInstancePadMaskPlan } from '../src/commands/instancePadMaskPlan.ts'`, resolveDir: import.meta.dirname }, bundle: true, platform: 'node', format: 'esm', write: false });
const { getInstancePadMaskPlan } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`);
const row = (type, id, ticket, data) => `${JSON.stringify({ type, id, ticket })}||${JSON.stringify(data)}|`;
const f = { uuid: 'isolated-board', parentProjectUuid: 'isolated-project', documentType: 3 };
const ctx = { vars: {}, documentTarget: f, assertDocumentTarget: async () => {} };
const componentId = 'e21';
const padId = 'e21e7';
const makeSource = (attrsMap = {}) => [
	row('DOCHEAD', undefined, 0, { docType: 'PCB', uuid: f.uuid }),
	row('COMPONENT', componentId, 1, { layerId: 1, x: 20, y: 10, angle: 0 }),
	row('ATTR', 'fp-attr', 2, { parentId: componentId, key: 'Footprint', value: 'fp' }),
	row('PAD_NET', JSON.stringify(['PAD_NET', componentId, '1', 'e7']), 3, { padNet: 'GND', attrsMap }),
].join('\n');
let board = makeSource();
let selectedLayer = 1;
let sourceMask = 0;
let runtimeMask = 0;
const getter = fields => Object.fromEntries(Object.entries(fields).map(([key, value]) => [`getState_${key}`, () => value]));
const api = {
	dmt_SelectControl: { getCurrentDocumentInfo: async () => f },
	sys_FileManager: {
		getDocumentSource: async () => board,
		getDocumentFootprintSources: async () => [{ footprintUuid: 'fp', documentSource: [
			row('DOCHEAD', undefined, 0, { docType: 'FOOTPRINT', uuid: 'fp' }),
			row('PAD', 'e7', 1, { num: '1', layerId: 1, topSolderExpansion: sourceMask }),
		].join('\n') }],
	},
	pcb_PrimitiveComponent: {
		getAll: async () => [getter({ Designator: 'U5', PrimitiveId: componentId, Footprint: { uuid: 'fp' }, Layer: 1 })],
		getAllPinsByPrimitiveId: async () => [getter({ PrimitiveId: padId, ParentComponentPrimitiveId: componentId, PadNumber: '1',
			Layer: selectedLayer, Net: 'GND', X: 20, Y: 10, Rotation: 0, Pad: ['RECT', 10, 20],
			SolderMaskAndPasteMaskExpansion: { topSolderMask: runtimeMask, bottomSolderMask: 3, topPasteMask: 2 } })],
	},
};
const params = { __projectUuid: f.parentProjectUuid, __docUuid: f.uuid, designator: 'U5', padNumber: '1', side: 'top', requested: 'inherit' };
const run = changes => getInstancePadMaskPlan({ ...params, ...changes }, ctx, api);
const explicit = await run({ expectedOld: { mode: 'explicit', expansionMil: 0 } });
assert.equal(explicit.current.mode, 'explicit');
assert.equal(explicit.current.effectiveMil, 0);
assert.equal(explicit.proposed.mode, 'inherit');
assert.equal(explicit.proposed.preserve.topPasteMask, 2);
assert.equal(explicit.proposed.preserve.bottomSolderMask, 3);
sourceMask = null;
runtimeMask = 4;
const inherited = await run({ expectedDigest: explicit.revision, expectedOld: { mode: 'inherit' }, requested: 0 });
assert.equal(inherited.current.mode, 'inherit');
assert.equal(inherited.current.effectiveMil, 4);
assert.equal(inherited.proposed.expansionMil, 0);
await assert.rejects(run({ expectedOld: { mode: 'explicit', expansionMil: 0 } }), /旧值/);
await assert.rejects(run({ expectedDigest: 'c'.repeat(64) }), /修订/);
await assert.rejects(run({ __projectUuid: 'other' }), /工程/);
await assert.rejects(run({ side: 'bottom' }), /铜面/);
await assert.rejects(run({ padNumber: '2' }), /实例焊盘/);
board = makeSource({ someOverride: true });
assert.equal((await run({})).current.mode, 'unverified');
console.log('PASS instance pad identity, 1:1 versus inherit, protected fields, and stale/mismatched target rejection');
