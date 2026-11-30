import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkPlacementDfm } from '../../skill-repository/ai-command-engine/scripts/check-pcb-placement.mjs';
import { checkPcbStage, checkViaDrills, comparePourRuleBindings } from '../../skill-repository/ai-command-engine/scripts/check-pcb-stage.mjs';

const profile = JSON.parse(await readFile(new URL('../../skill-repository/ai-command-engine/examples/jlc-4layer-2-1-1-2oz-rules.json', import.meta.url), 'utf8'));
assert.equal(profile.Physics.Track.copperThickness2oz.isSetDefault, true);
assert.deepEqual(Object.keys(profile.Physics.Track), ['copperThickness2oz']);
assert.deepEqual(Object.keys(profile.Spacing['Safe Spacing']), ['copperThickness2oz']);
assert.ok(Math.abs(profile.Physics.Track.copperThickness2oz.form.data[1].minValue - 0.2) < 0.000001);
const mask = profile.Expansion['Solder Mask Expansion'].solderMaskExpansion.form;
assert.deepEqual([mask.padToplayerExpansion, mask.padBottomlayerExpansion, mask.viaToplayerExpansion], [0, 0, -25.4]);

const model = (partNumber, widthMm, heightMm, extras = {}) => ({ partNumber, widthMm, heightMm, source: 'fixture dimensions', ...extras });
const component = (ref, xMm, yMm, width, height, side = 'top') => ({ ref, partNumber: ref,
	xMm, yMm, side, rotationDeg: 0, assembly: 'smt', body: model(ref, width, height),
	envelopes: { leads: { applicable: false, source: 'fixture' } } });
const input = { unit: 'mm', revision: 'fixture', requireAssemblyEnvelopes: true,
	rules: { bodyGapMm: 0.3, edgeGapMm: 0.5, source: 'engineering fixture' },
	board: { outline: [[0, 0], [30, 0], [30, 25], [0, 25]], cutouts: [], assemblyKeepouts: [
		{ name: 'bottom rail', side: 'bottom', polygon: [[22, 12], [24, 12], [24, 15], [22, 15]] },
	] }, components: [
		component('C9', 10, 12.87, 1, 0.5), component('U3', 10, 10, 4, 4.9),
		component('C19', 0.86, 18, 0.8, 1.6),
		{ ...component('J8', 20, 10, 2, 2, 'bottom'), assembly: 'manual', envelopes: { leads: { applicable: false, source: 'fixture' }, access: model('J8', 6, 6) } },
		component('C99', 23, 10, 1, 1, 'bottom'), component('U99', 22, 13, 1, 1, 'bottom'),
	] };
const placed = checkPlacementDfm(input);
const find = (check, ref) => placed.findings.find(item => item.check === check && item.refs.includes(ref));
assert(Math.abs(find('body-gap', 'C9').distanceMm - 0.17) < 1e-8);
assert(Math.abs(find('board-edge', 'C19').distanceMm - 0.46) < 1e-8);
assert(find('assembly-envelope', 'J8').refs.includes('C99'));
assert.equal(find('assembly-edge', 'U99').side, 'bottom');
const missing = structuredClone(input);
missing.components.find(item => item.ref === 'J8').envelopes.access.partNumber = 'different-part';
assert(checkPlacementDfm(missing).unresolved.some(item => item.ref === 'J8' && item.check === 'access'));
assert.equal(checkPlacementDfm({ ...input, components: [] }).status, 'incomplete');
const overhang = component('EDGE', 0.9, 10, 0.7, 1.2);
overhang.envelopes.leads = model('EDGE', 2.8, 1.2);
assert(checkPlacementDfm({ ...input, components: [overhang] }).findings.some(item => item.check === 'assembly-envelope-edge'));
const leadA = component('A', 2, 3, 0.5, 0.5);
const leadB = component('B', 3.17, 3, 0.5, 0.5);
leadA.envelopes.leads = model('A', 1, 0.5);
leadB.envelopes.leads = model('B', 1, 0.5);
assert(checkPlacementDfm({ ...input, components: [leadA, leadB] }).findings.some(item => item.check === 'assembly-envelope' && Math.abs(item.distanceMm - 0.17) < 1e-8));

const document = { uuid: 'test-pcb', parentProjectUuid: 'test-project' };
const revision = { target: document, digest: 'a'.repeat(64), rulesDigest: 'b'.repeat(64) };
const source = '{"type":"DOCHEAD"}||{"docType":"PCB","uuid":"test-pcb"}|\n'
	+ '{"type":"VIA","id":"e1","ticket":1}||{"centerX":0,"centerY":0,"holeDiameter":12,"viaDiameter":20,"viaType":"NORMAL","netName":"GND"}|';
assert(checkViaDrills(source, document.uuid, 0.3, 0.15).findings.some(item => item.check === 'via-annular-ring'));
const pour = key => `\n${JSON.stringify({ type: 'RULE_SELECTOR', id: JSON.stringify(['RULE_SELECTOR', ['POUR', 'pour1']]), ticket: 2 })}||${JSON.stringify({ ruleKeyValue: key })}|`;
assert.deepEqual(comparePourRuleBindings(source + pour({}), source + pour({ SAFE: 'default' }), document.uuid), [
	{ id: 'pour1', before: { ruleKeyValue: {} }, after: { ruleKeyValue: { SAFE: 'default' } } },
]);
const scope = { configuration: { track: 'four-layer' }, netRules: [{ name: 'GND' }] };
const root = await mkdtemp(join(tmpdir(), 'ace-dfm-regression-'));
try {
	const stack = JSON.parse(await readFile(new URL('../../skill-repository/ai-command-engine/examples/jlc-4layer-2-1-1-2oz-stackup.json', import.meta.url), 'utf8'));
	await writeFile(join(root, 'setup-rules.json'), JSON.stringify(profile));
	await writeFile(join(root, 'stack.json'), JSON.stringify(stack));
	const layers = [1, 2, 15, 16].map(id => ({ id, type: 'SIGNAL', layerStatus: 1 }));
	const physical = stack.physicalStacking.map(({ values }, index) =>
		`${JSON.stringify({ type: 'LAYER_PHYS', ticket: index + 1, id: JSON.stringify(['LAYER_PHYS', values['Layer Id']]) })}||${JSON.stringify({
			zIndex: index, thickness: values.Thickness / 0.0254, permittivity: values.Permittivity, lossTangent: values['Loss Tangent'],
		})}|`).join('\n');
	const setupSource = `${source}\n${physical}`;
	const setup = { stage: 'setup', projectUuid: document.parentProjectUuid, docUuid: document.uuid, instanceId: 'test-instance',
		rulesFile: 'setup-rules.json', stackupFile: 'stack.json', process: { source: 'fixture' } };
	const readback = { document, configurationName: 'four-layer', configuration: { config: profile }, netRules: [] };
	const runSetup = (ruleData = readback, copper = layers, sourceData = setupSource, input = setup) => checkPcbStage(input, root, async cmd => ({
		'pcb.getRevision': revision, 'pcb.getDesignRules': ruleData, 'pcb.listLayers': copper,
		'project.getDocumentSource': { source: sourceData },
	})[cmd]);
	assert.equal((await runSetup()).status, 'pass');
	const wrongLayer = layers.map(layer => layer.id === 15 ? { ...layer, type: 'PLANE' } : layer);
	assert.deepEqual((await runSetup(readback, wrongLayer)).findings.map(item => item.check), ['enabled-copper']);
	const wrongVia = { ...readback, netRules: [{ type: 'netClass', name: 'Power', sub: [{ type: 'net', name: 'VBAT', 'Via Size': 'unexpected' }] }] };
	assert.deepEqual((await runSetup(wrongVia)).findings.map(item => item.check), ['net-rules']);
	const netPair = { ...readback, netRules: [{ name: 'VBAT', type: 'net', targetNet: 'GND', 'Safe Spacing': 'default' }] };
	assert.equal((await runSetup(netPair)).pending[0].check, 'net-rules');
	const customRules = structuredClone(profile);
	customRules.Physics.Track.Power = { ...customRules.Physics.Track.copperThickness2oz, editName: 'Power', isSetDefault: false };
	await writeFile(join(root, 'custom-rules.json'), JSON.stringify(customRules));
	const custom = { ...readback, configuration: { config: customRules }, netRules: [{ name: 'VBAT', type: 'net', Track: 'Power' }] };
	const { configuration, netRules } = custom;
	await writeFile(join(root, 'approved.json'), JSON.stringify({ name: 'four-layer', scope: { configuration, netRules } }));
	const selector = (id, context) => `\n${JSON.stringify({ type: 'RULE_SELECTOR', ticket: 101, id: JSON.stringify(['RULE_SELECTOR', id]) })}||${JSON.stringify(context)}|`;
	const customSource = setupSource + selector(['NET', 'VBAT'], { ruleOrder: 4, ruleKeyValue: { TRACK: 'Power' }, parent: null })
		+ selector(['REGION', 'r1'], { ruleKeyValue: { TRACK: 'Power' } });
	await writeFile(join(root, 'approved-source.txt'), customSource);
	const dedicated = { ...setup, rulesFile: 'custom-rules.json' };
	assert.equal((await runSetup(custom, layers, customSource, dedicated)).status, 'incomplete');
	const approvedSetup = { ...dedicated, process: { ...setup.process, expectedRulesFile: 'approved.json', expectedRuleBindingsSource: 'approved-source.txt' } };
	assert.equal((await runSetup(custom, layers, customSource, approvedSetup)).status, 'pass');
	assert.equal((await runSetup(custom, layers, customSource.replaceAll('r1', 'r2'), approvedSetup)).findings[0].check, 'source-rule-bindings');
	assert.equal((await runSetup({ ...custom, netRules: [] }, layers, customSource, approvedSetup)).findings[0].check, 'net-rules');
	assert.equal((await runSetup(custom)).findings[0].check, 'design-rules');

	await writeFile(join(root, 'rules.json'), JSON.stringify({ name: 'four-layer', scope }));
	const config = { stage: 'routing', projectUuid: document.parentProjectUuid, docUuid: document.uuid, instanceId: 'test-instance',
		expectedRevision: revision.digest, process: { source: 'fixture', expectedRulesFile: 'rules.json', minimumViaAnnularRingMm: 0.15 } };
	const drc = { revision: { target: document, before: revision.digest, after: revision.digest,
		rulesBefore: revision.rulesDigest, rulesAfter: revision.rulesDigest },
		totalCount: 1, violations: [{ rule: 'clearance' }], categoryCount: { clearance: 1 }, coverage: { ruleCoverage: 'unknown' } };
	let calls = [];
	const replay = async (overrides = {}) => {
		calls = [];
		return checkPcbStage(config, root, async (cmd, params) => {
			calls.push(cmd);
			assert.equal(params.__projectUuid, document.parentProjectUuid);
			assert.equal(params.__docUuid, document.uuid);
			const response = { 'pcb.getRevision': revision, 'pcb.getDesignRules': { configurationName: 'four-layer', ...scope },
				'pcb.runDrcDetailed': drc, 'project.getDocumentSource': { source }, ...overrides };
			if (response[cmd] instanceof Error) throw response[cmd];
			return response[cmd];
		});
	};
	let result = await replay();
	assert(result.findings.some(item => item.check === 'native-drc' && item.detail.violations[0].rule === 'clearance'));
	assert(result.pending.some(item => item.check === 'native-drc'));
	result = await replay({ 'pcb.getRevision': { ...revision, target: { ...document, uuid: 'wrong-pcb' } } });
	assert.deepEqual(calls, ['pcb.getRevision']);
	assert.equal(result.status, 'incomplete');
	result = await replay({ 'pcb.getRevision': { ...revision, digest: 'c'.repeat(64) } });
	assert.deepEqual(calls, ['pcb.getRevision']);
	assert.equal(result.freshness, 'stale');
	result = await replay({ 'pcb.getDesignRules': { configurationName: 'four-layer', configuration: scope.configuration, netRules: [] },
		'pcb.runDrcDetailed': { ...drc, violations: [], truncated: true } });
	assert(result.findings.some(item => item.check === 'design-rule-scope'));
	assert(result.pending.some(item => item.check === 'native-drc'));
	result = await replay({ 'pcb.runDrcDetailed': new Error('timeout') });
	assert(result.pending.some(item => item.check === 'pcb.runDrcDetailed'));
	await writeFile(join(root, 'partial.json'), JSON.stringify({ ...input, revision: revision.digest, components: [input.components[0]] }));
	const placedReport = await checkPcbStage({ ...config, stage: 'placement', placementFile: 'partial.json' }, root, async (cmd) => ({
		'pcb.getRevision': revision,
		'pcb.getDesignRules': { configurationName: 'four-layer', ...scope },
		'pcb.listComponents': [{ designator: 'C9', x: 10 / 0.0254, y: 12.87 / 0.0254, layer: 1, rotation: 0 }, { designator: 'J8' }],
	})[cmd]);
	assert.equal(placedReport.checks.placement.status, 'incomplete');
	assert.deepEqual(placedReport.checks.placement.inventory.unlisted, ['J8']);
	for (const filename of ['gerber.zip', 'bom.csv', 'cpl.csv', 'stencil.zip']) await writeFile(join(root, filename), filename);
	let inspected;
	const packageReport = await checkPcbStage({ ...config, stage: 'manufacturing', manufacturing: {
		gerber: 'gerber.zip', revision: revision.digest, stencil: 'stencil.zip',
		assembly: { bom: 'bom.csv', placement: 'cpl.csv' }, fingerprints: { bom: '0'.repeat(64), stencil: '0'.repeat(64) },
	} }, root, async (cmd, params) => {
		if (cmd === 'dfm.inspectManufacturingFiles') {
			inspected = params;
			return { mask: { complete: true } };
		}
		return ({ 'pcb.getRevision': revision, 'pcb.getDesignRules': { configurationName: 'four-layer', ...scope },
			'pcb.runDrcDetailed': drc, 'project.getDocumentSource': { source } })[cmd];
	});
	assert(inspected.gerberBase64);
	assert.equal(inspected.assembly, undefined);
	assert.equal(inspected.stencilBase64, undefined);
	assert.deepEqual(packageReport.findings.filter(item => item.check === 'artifact-fingerprint').map(item => item.detail.key), ['bom', 'stencil']);
}
finally { await rm(root, { recursive: true, force: true }); }

console.log('PASS setup defaults, copper-layer roles, net and region bindings, placement, drills, wrong PCB, stale revision, truncated DRC and timeout');
