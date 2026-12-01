import type { ICommandContext, ICommandDef } from '../engine/types';
import { assertJsonValue, cloneRuleValue, stableRuleJson } from '../pcb/ruleEditing';
import { parseSourceLog, resolveRecords } from '../pcb/sourcelog';

const copperField = 'Copper Zone';

async function bindRegionCopperRule(params: Record<string, any>, ctx?: ICommandContext) {
	const { regionName, ruleName } = params;
	const dryRun = params.dryRun ?? true;
	if (typeof regionName !== 'string' || !regionName.trim()
		|| (ruleName !== null && (typeof ruleName !== 'string' || !ruleName.trim()))
		|| (params.dryRun !== undefined && typeof params.dryRun !== 'boolean'))
		throw new Error('请指定约束区域名称、铺铜规则名（null 解除绑定）及可选布尔值 dryRun');
	const target = ctx?.documentTarget;
	if (target?.documentType !== 3 || !ctx?.assertDocumentTarget)
		throw new Error('区域规则操作需要已核对的 PCB 目标');
	const check = async () => {
		ctx.stopSignal?.assertActive();
		await ctx.assertDocumentTarget!();
	};
	const read = async () => {
		await check();
		const rows = await eda.pcb_Drc.getRegionRules();
		await check();
		const source = await eda.sys_FileManager.getDocumentSource();
		await check();
		if (!Array.isArray(rows) || rows.some(row => row?.type !== 'region' || typeof row.name !== 'string')
			|| new Set(rows.map(row => row.name)).size !== rows.length || typeof source !== 'string')
			throw new Error('区域规则或 PCB 源码读回无效');
		assertJsonValue(rows, '区域规则');
		const document = parseSourceLog(source);
		if (document.docType !== 'PCB' || document.uuid !== target.uuid)
			throw new Error('区域规则源码与当前 PCB 不一致');
		return { rows: cloneRuleValue(rows), records: resolveRecords(document) };
	};
	const before = await read();
	const matches = before.rows.filter(row => row.constraintName === regionName);
	if (matches.length !== 1 || !Object.hasOwn(matches[0], copperField))
		throw new Error(`约束区域 ${regionName} 或其铺铜绑定无法唯一定位`);
	const row = matches[0];
	const region = before.records.get(`REGION\0${row.name}`)?.data;
	if (region?.regionType !== 'CONSTRAINT' || region.name !== regionName)
		throw new Error('约束区域名称或图元身份与 PCB 源码不一致');
	if (ruleName !== null && !before.records.has(`RULE\0${JSON.stringify(['RULE', 'COPPER', ruleName])}`))
		throw new Error(`当前 PCB 缺少铺铜规则 ${ruleName}`);
	const selectorKey = `RULE_SELECTOR\0${JSON.stringify(['RULE_SELECTOR', ['REGION', row.name]])}`;
	const boundValue = (snapshot: typeof before) => snapshot.records.get(selectorKey)?.data.ruleKeyValue?.COPPER ?? null;
	const oldRule = row[copperField];
	if (boundValue(before) !== oldRule || (oldRule !== null && typeof oldRule !== 'string'))
		throw new Error('铺铜绑定的接口值与 PCB 源码不一致');
	const result = { target, regionName, regionId: row.name, oldRule, ruleName, dryRun };
	if (dryRun || oldRule === ruleName)
		return { ...result, changed: false, wouldChange: oldRule !== ruleName, verified: true };

	const withoutCopper = (snapshot: typeof before) => {
		const selector = snapshot.records.get(selectorKey)?.data;
		const { COPPER: _ignored, ...otherBindings } = selector?.ruleKeyValue ?? {};
		return {
			otherRecords: [...snapshot.records].filter(([key]) => key !== selectorKey)
				.map(([key, record]) => [key, record.data] as const).sort(([a], [b]) => a.localeCompare(b)),
			selector: {
				ruleKeyValue: otherBindings,
				copperValue: selector?.copperValue ?? {},
				innerPlaneValue: selector?.innerPlaneValue ?? {},
				parent: selector?.parent ?? null,
			},
		};
	};
	const expected = before.rows.map(item => item.name === row.name ? { ...item, [copperField]: ruleName } : item);
	const comparableRows = (rows: typeof before.rows) => stableRuleJson([...rows].sort((a, b) => a.name.localeCompare(b.name)));
	const fresh = await read();
	if (comparableRows(fresh.rows) !== comparableRows(before.rows) || boundValue(fresh) !== oldRule
		|| stableRuleJson(withoutCopper(fresh)) !== stableRuleJson(withoutCopper(before)))
		throw new Error('写入前 PCB 或区域规则已变化，请重新预览');
	await check();
	try {
		const sdkResult = await eda.pcb_Drc.overwriteRegionRules(expected);
		const after = await read();
		if (sdkResult !== true || comparableRows(after.rows) !== comparableRows(expected) || boundValue(after) !== ruleName
			|| stableRuleJson(withoutCopper(after)) !== stableRuleJson(withoutCopper(before)))
			throw new Error('区域绑定、其他规则或 PCB 对象的回读与预期不符');
		return { ...result, changed: true, verified: true };
	}
	catch (error) {
		throw new Error(`区域规则写入后的结果未确认：${String(error)}`, {
			cause: { ...result, partial: true, outcome: 'unknown', retryable: false },
		});
	}
}

export const pcbRegionRuleCommands: ICommandDef[] = [{
	name: 'pcb.bindRegionCopperRule',
	summary: '预览或绑定已有约束区域的铺铜规则，支持已创建的无连接规则',
	params: [
		{ name: 'regionName', type: 'string', required: true, description: '现有约束区域名称' },
		{ name: 'ruleName', type: 'string | null', required: true, description: '当前 PCB 已有铺铜规则名称，null 解除绑定' },
		{ name: 'dryRun', type: 'boolean', description: '默认 true。false 才写入' },
	],
	returns: '目标、区域 ID、新旧规则、是否改动和读回状态。需另行重铺验证、保存重开',
	example: { cmd: 'pcb.bindRegionCopperRule', params: { regionName: 'CU_NO_CONNECT', ruleName: 'copperRegion1' } },
	handler: bindRegionCopperRule,
}];
