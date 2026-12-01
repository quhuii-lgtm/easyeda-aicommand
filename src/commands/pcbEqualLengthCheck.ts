import type { ICommandContext, ICommandDef } from '../engine/types';
import { pcbSourceRevision } from '../pcb/dsnSourceSnapshot';
import { buildRoutingPaths, trackLength } from '../pcb/routingDetourPaths';
import { routingRemnantSource } from '../pcb/routingRemnantSource';

function toleranceMil(rule: { unit?: unknown; form?: { netLengthTolerance?: unknown; constraintMode?: unknown } } | undefined) {
	const value = rule?.form?.netLengthTolerance;
	if (typeof value !== 'number' || !Number.isFinite(value) || value < 0
		|| (rule?.form?.constraintMode != null && rule.form.constraintMode !== 'length'))
		return null;
	if (rule?.unit === 'mm')
		return value / 0.0254;
	if (rule?.unit === 'mil')
		return value;
	return null;
}

async function getEqualLengthCheck(params: Record<string, any>, ctx?: ICommandContext) {
	const { groupName } = params;
	if (groupName !== undefined && (typeof groupName !== 'string' || !groupName.trim()))
		throw new Error('groupName 必须是非空字符串');
	const target = ctx?.documentTarget;
	if (target?.documentType !== 3 || !ctx?.assertDocumentTarget)
		throw new Error('等长检查需要已核对的 PCB 目标');
	const check = async () => {
		ctx.stopSignal?.assertActive();
		await ctx.assertDocumentTarget!();
	};
	await check();
	const source = await eda.sys_FileManager.getDocumentSource();
	if (typeof source !== 'string')
		throw new Error('无法读取 PCB 走线源码');
	const revision = await pcbSourceRevision(source, target.uuid);
	const input = routingRemnantSource(source);
	await check();
	const groups = await eda.pcb_Drc.getAllEqualLengthNetGroups();
	await check();
	const rules = await eda.pcb_Drc.getNetRules();
	await check();
	const configuration = await eda.pcb_Drc.getCurrentRuleConfiguration();
	if (!Array.isArray(groups) || !Array.isArray(rules) || !configuration?.config)
		throw new Error('等长组或规则读取失败');
	const selected = groups.filter(group => groupName === undefined || group.name === groupName);
	if (groupName !== undefined && selected.length !== 1)
		throw new Error(`等长组 ${groupName} 无法唯一定位`);
	const definitions = configuration.config.Physics?.['Net Length Tolerance'] ?? {};
	const measured = new Map<string, Awaited<ReturnType<typeof measure>>>();
	async function measure(net: string) {
		await check();
		const hostLength = await eda.pcb_Net.getNetLength(net);
		const tracks = input.tracks.filter(track => track.net === net);
		const vias = input.vias.filter(via => via.net === net);
		const trackIssues = input.issues.filter(issue => issue.net === net && issue.reason.startsWith('走线'));
		const lengths = tracks.map(track => ({ id: track.id, layer: track.layer, arc: track.arc !== undefined, lengthMil: trackLength(track) }));
		const complete = trackIssues.length === 0 && lengths.length > 0
			&& lengths.every(track => Number.isFinite(track.lengthMil) && track.lengthMil > 0);
		const routing = buildRoutingPaths({ tracks, vias, pads: [], copper: [] });
		const total = lengths.reduce((sum, track) => sum + track.lengthMil, 0);
		return {
			net, trackLengthMil: complete ? total : null, hostLengthMil: Number.isFinite(hostLength) ? hostLength : null,
			trackCount: tracks.length, arcCount: tracks.filter(track => track.arc !== undefined).length,
			viaCount: vias.length, tracks: lengths, pathRuns: routing.paths.map(path => ({
				status: path.status === 'unsupported-arc' ? 'contains-arc' : path.status,
				lengthMil: path.lengthMil, layerSwitchCount: path.layerSwitchCount, viaIds: path.viaIds,
			})), issues: [...trackIssues, ...routing.issues],
		};
	}
	const report = [];
	for (const group of selected) {
		const members = [...new Set(group.nets)];
		const bindings = rules.filter(row => row.type === 'equalLengthGroup' && row.name === group.name);
		const binding = bindings.length === 1 ? bindings[0] : undefined;
		const ruleKey = binding?.['Net Length Tolerance'];
		const candidates = ruleKey === 'default' || ruleKey === null
			? Object.entries(definitions).filter(([, rule]: [string, any]) => rule?.isSetDefault === true)
			: typeof ruleKey === 'string' && Object.hasOwn(definitions, ruleKey) ? [[ruleKey, definitions[ruleKey]]] : [];
		const resolvedRule = candidates.length === 1 ? candidates[0] : undefined;
		const tolerance = toleranceMil(resolvedRule?.[1]);
		const measurements = [];
		for (const net of members) {
			if (!measured.has(net))
				measured.set(net, await measure(net));
			measurements.push(measured.get(net)!);
		}
		const lengths = measurements.map(row => row.trackLengthMil);
		const hasLengths = lengths.length >= 2 && lengths.every((length): length is number => length !== null);
		const spread = hasLengths ? Math.max(...lengths) - Math.min(...lengths) : null;
		const reference = typeof binding?.targetNet === 'string' && binding.targetNet ? binding.targetNet : null;
		const referenceIndex = reference ? members.indexOf(reference) : -1;
		const compared = reference && referenceIndex < 0 ? null
			: reference && hasLengths ? Math.max(...lengths.map(length => Math.abs(length - lengths[referenceIndex]))) : spread;
		const excess = compared === null || tolerance === null ? null : Math.max(0, compared - tolerance);
		report.push({
			group: group.name, ruleName: resolvedRule?.[0] ?? null, binding: ruleKey ?? null,
			toleranceMil: tolerance, referenceNet: reference, measurements, spreadMil: spread,
			comparedDifferenceMil: compared, excessMil: excess,
			status: excess === null ? 'unknown' : excess > 1e-7 ? 'out-of-tolerance' : 'within-tolerance',
		});
	}
	await check();
	const after = await eda.sys_FileManager.getDocumentSource();
	if (typeof after !== 'string' || await pcbSourceRevision(after, target.uuid) !== revision)
		throw new Error('检查时 PCB 或规则已变化，请在当前修订重新检查');
	await check();
	return { target, revision, groups: report, metric: 'routed-track-centerline-total-per-net',
		coverage: { branchTracks: 'included-once', arcs: 'arc-length', viaBarrels: 'excluded', padAndPourPaths: 'excluded', endToEndDelay: 'not-evaluated' } };
}

export const pcbEqualLengthCheckCommands: ICommandDef[] = [{
	name: 'pcb.getEqualLengthCheck',
	summary: '只读按 PCB 实际走线中心线总长补查等长网络组，计入支路和弧长，单独列出过孔',
	params: [{ name: 'groupName', type: 'string', description: '指定等长组名称，省略检查全部' }],
	returns: '目标和修订、各组的容差、成员总线长、过孔、超限量和覆盖范围。适用于网络总线长，不代表特定引脚之间的时延',
	example: { cmd: 'pcb.getEqualLengthCheck', params: { groupName: 'DATA' } },
	handler: getEqualLengthCheck,
}];
