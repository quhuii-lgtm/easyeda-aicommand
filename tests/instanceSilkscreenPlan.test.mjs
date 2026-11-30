import assert from 'node:assert/strict'
import { build } from 'esbuild'

async function importBundle(entry) {
	const result = await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false })
	return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`)
}

const [{ instanceSilkscreenPlanCommands }, { pcbSourceRevision }] = await Promise.all([
	importBundle('src/commands/instanceSilkscreenPlan.ts'),
	importBundle('src/pcb/dsnSourceSnapshot.ts'),
])
const command = instanceSilkscreenPlanCommands.find(item => item.name === 'pcb.getInstanceSilkscreenPlan')
assert.ok(command)

const pcbUuid = 'silk-plan-test-pcb'
const projectUuid = 'silk-plan-test-project'
const tabId = 73
const records = [
	{ header: { type: 'DOCHEAD', id: 'head', ticket: 1 }, data: { docType: 'PCB', uuid: pcbUuid, client: 'test' } },
	{ header: { type: 'COMPONENT', id: 'component-r21', ticket: 2 }, data: { x: 100, y: 200, angle: 0, layerId: 1, attrs: {} } },
	{ header: { type: 'ATTR', id: 'designator-r21', ticket: 3 }, data: { parentId: 'component-r21', key: 'Designator', value: 'R21' } },
	{ header: { type: 'ATTR', id: 'footprint-r21', ticket: 4 }, data: { parentId: 'component-r21', key: 'Footprint', value: 'fp-test' } },
	{ header: { type: 'COMPONENT', id: 'component-r23', ticket: 5 }, data: { x: 500, y: 600, angle: 90, layerId: 1, attrs: {} } },
	{ header: { type: 'ATTR', id: 'designator-r23', ticket: 6 }, data: { parentId: 'component-r23', key: 'Designator', value: 'R23' } },
	{ header: { type: 'ATTR', id: 'footprint-r23', ticket: 7 }, data: { parentId: 'component-r23', key: 'Footprint', value: 'fp-test' } },
]
const boardSource = records.map(record => `${JSON.stringify(record.header)}||${JSON.stringify(record.data)}|`).join('\n')
const footprintSource = [
	`${JSON.stringify({ type: 'DOCHEAD', id: 'fp-head', ticket: 1 })}||${JSON.stringify({ docType: 'FOOTPRINT', uuid: 'fp-test' })}|`,
	`${JSON.stringify({ type: 'POLY', id: 'frame-top', ticket: 2 })}||${JSON.stringify({ layerId: 3, width: 1, path: [0, 0, 'L', 10, 0, 'ARC', 90, 10, 10] })}|`,
].join('\n')
const componentRuntime = {
	getState_PrimitiveId: () => 'component-r21',
	getState_Footprint: () => ({ uuid: 'fp-test' }),
	getState_X: () => 100,
	getState_Y: () => 200,
	getState_Rotation: () => 0,
	getState_Layer: () => 1,
}
const otherSameFootprintRuntime = {
	getState_PrimitiveId: () => 'component-r23',
	getState_Footprint: () => ({ uuid: 'fp-test' }),
	getState_X: () => 500,
	getState_Y: () => 600,
	getState_Rotation: () => 90,
	getState_Layer: () => 1,
}
globalThis.eda = {
	dmt_SelectControl: {
		async getCurrentDocumentInfo() { return { documentType: 3, uuid: pcbUuid, parentProjectUuid: projectUuid, tabId } },
	},
	sys_FileManager: {
		async getDocumentSource() { return boardSource },
		async getDocumentFootprintSources() { return [{ footprintUuid: 'fp-test', documentSource: footprintSource }] },
	},
	pcb_Drc: { async getCurrentRuleConfiguration() { return { clearance: 6 } } },
	pcb_PrimitiveComponent: {
		async getAll() { return [componentRuntime, otherSameFootprintRuntime] },
	},
}
const context = {
	documentTarget: { documentType: 3, uuid: pcbUuid, parentProjectUuid: projectUuid, tabId },
	async assertDocumentTarget() {},
}
const digest = await pcbSourceRevision(boardSource, pcbUuid)
const result = await command.handler({ designator: 'R21', expectedDigest: digest, side: 'top', preview: { localPrimitiveId: 'frame-top', segmentIndex: 0, action: 'shorten', trimEndMil: 2 }, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context)
assert.equal(result.readOnly, true)
assert.equal(result.sourceStable, true)
assert.equal(result.strokes.length, 1)
assert.ok(result.strokes.every(stroke => stroke.sourceIdentity.componentId === 'component-r21'))
assert.equal(result.strokes.some(stroke => stroke.sourceIdentity.componentId === 'component-r23'), false)
assert.deepEqual(result.strokes[0].global.segments[0], { type: 'line', a: { x: 100, y: 200 }, b: { x: 110, y: 200 } })
assert.deepEqual(result.preview.after, { a: { x: 100, y: 200 }, b: { x: 108, y: 200 }, lengthMil: 8 })
assert.equal(result.preview.clearance.status, 'candidate-unvalidated')
assert.equal(Object.keys(eda).some(key => /modify|delete|create/i.test(key)), false)

const move = await command.handler({ designator: 'R21', expectedDigest: digest, preview: { localPrimitiveId: 'frame-top', segmentIndex: 0, action: 'move', dxMil: 3, dyMil: -1 }, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context)
assert.deepEqual(move.preview.after, { a: { x: 103, y: 199 }, b: { x: 113, y: 199 } })
const remove = await command.handler({ designator: 'R21', expectedDigest: digest, preview: { localPrimitiveId: 'frame-top', segmentIndex: 0, action: 'delete' }, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context)
assert.equal(remove.preview.after, null)
assert.equal(remove.preview.neighborJoins, 'not-reconnected; endpoint continuity must be reviewed')

await assert.rejects(
	command.handler({ designator: 'R21', expectedDigest: '0'.repeat(64), __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context),
	/PCB 修订已变化/,
)
await assert.rejects(
	command.handler({ designator: 'R21', expectedDigest: digest, preview: { localPrimitiveId: 'frame-top', segmentIndex: 1, action: 'move', dxMil: 1, dyMil: 0 }, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context),
	/单段直线/,
)
await assert.rejects(
	command.handler({ designator: 'R22', expectedDigest: digest, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context),
	/没有唯一匹配位号/,
)

// A project-library fallback is permitted only for the exact missing footprint UUID
// and the current project's library UUID; it must retain that provenance in the result.
eda.sys_FileManager.getDocumentFootprintSources = async () => []
eda.lib_LibrariesList = { async getProjectLibraryUuid() { return 'project-footprints-only' } }
eda.lib_Footprint = { async getDocumentSource(uuid, libraryUuid) { assert.equal(uuid, 'fp-test'); assert.equal(libraryUuid, 'project-footprints-only'); return footprintSource } }
const libraryFallback = await command.handler({ designator: 'R21', expectedDigest: digest, __projectUuid: projectUuid, __docUuid: pcbUuid, __tabId: tabId }, context)
assert.equal(libraryFallback.strokes[0].sourceIdentity.source, 'project-library')
assert.equal(libraryFallback.strokes[0].sourceIdentity.libraryUuid, 'project-footprints-only')

console.log('instance silkscreen plan regression: PASS')
