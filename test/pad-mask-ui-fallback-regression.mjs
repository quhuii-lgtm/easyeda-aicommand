import assert from 'node:assert/strict';
import { bindPadMaskTarget, createPadMaskUiSession } from '../../skill-repository/ai-command-engine/scripts/set-pad-mask-ui.mjs';

async function main() {
	const target = { projectUuid: 'test-project', docUuid: 'test-pcb', designator: 'U5', padNumber: '1', padId: 'e550e17' };
	const window = { id: 5, app: 'test', title: 'test' };
	const actions = [];
	let custom = false;
	let input = '跟随规则';
	let committed = false;
	let uiPadId = 'e550e17';
	const getWindowState = async () => {
		const field = custom ? '' : '(disabled) ';
		const rows = [
			`0 document (文档) Value: https://pro.lceda.cn/editor#id=test-project,tab=test-pcb@test-project ID: RootWebArea`,
			' 1 group (组) ID: multi-attr',
			...(custom ? ['  2 group (组) ID: pcb-attr'] : ['  2 group (组)']),
			'   3 text (文本) 焊盘',
			'   4 text (文本) 选中数量',
			'   5 text (文本) 1',
			'   18 text (文本) 图层',
			'   6 text (文本) 顶层',
			'   7 text (文本) 编号',
			'   8 text field (编辑) (disabled) Value: 1',
			'   9 text (文本) ID',
			`   10 text field (编辑) (disabled) Value: ${uiPadId}`,
			'   11 text (文本) 阻焊/助焊扩展',
			'   12 radio button (单选按钮) 自定义',
			'   13 text (文本) 阻焊扩展',
			`   14 text field (编辑) ${field}Value: ${input}`,
			'   15 text (文本) 助焊扩展',
			`   16 text field (编辑) ${field}Value: ${custom ? '0mm' : input}`,
			'   17 text (文本) 热焊',
		];
		return { window, accessibility: { tree: rows.join('\n') } };
	};
	const sky = {
		get_window_state: getWindowState,
		async click({ element_index }) {
			actions.push(element_index);
			if (element_index === 12) {
				custom = true;
				input = '0.051mm';
			}
			if (element_index === 3) committed = true;
		},
		async set_value({ element_index, value }) {
			assert.equal(element_index, 14);
			actions.push('value');
			input = value;
		},
	};
	const identity = async () => ({ ...target, topSolderMask: committed ? 0 : 2 });
	const blocked = createPadMaskUiSession({ sky, window, target, readTarget: identity });
	assert.equal((await blocked.inspect()).next, 'handoff');
	await assert.rejects(blocked.advance('custom'));
	const mismatch = createPadMaskUiSession({ sky, window, target, readTarget: async () => ({ ...target, docUuid: 'wrong' }) });
	await assert.rejects(mismatch.inspect(), /docUuid/);
	uiPadId = 'wrong-pad';
	await assert.rejects(blocked.inspect(), /指定顶层单焊盘/);
	uiPadId = target.padId;
	assert.deepEqual(actions, []);

	const allowed = createPadMaskUiSession({ sky, window, target, readTarget: identity, allowConvertingInheritedExpansions: true });
	assert.equal((await allowed.inspect()).next, 'custom');
	assert.equal((await allowed.advance('custom')).next, 'focus');
	assert.equal((await allowed.advance('focus')).next, 'zero');
	input = '0.08mm';
	await assert.rejects(allowed.advance('zero'), /步骤已变化/);
	assert.deepEqual(actions, [12, 14]);
	assert.equal((await allowed.inspect()).next, 'zero');
	assert.equal((await allowed.advance('zero')).next, 'commit');
	const done = await allowed.advance('commit');
	assert.equal(done.next, 'done');
	assert.equal(done.convertedInheritedExpansions, true);
	assert.deepEqual(actions, [12, 14, 'value', 3]);

	const requestNames = [];
	const transport = async ({ cmd, params }) => {
		requestNames.push(cmd);
		assert.equal(params.__projectUuid, target.projectUuid);
		assert.equal(params.__docUuid, target.docUuid);
		const data = {
			'pcb.getRevision': { target: { parentProjectUuid: target.projectUuid, uuid: target.docUuid } },
			'pcb.listComponents': [{ designator: target.designator, primitiveId: 'e550' }],
			'pcb.getComponentPads': [{ layer: 1, padNumber: target.padNumber, padId: target.padId }],
			'pcb.select': { selected: true },
		};
		return { ok: true, data: data[cmd] };
	};
	const readThroughPlugin = bindPadMaskTarget(transport, target);
	assert.deepEqual(await readThroughPlugin.selectTarget(), target);
	assert.deepEqual(requestNames, ['pcb.getRevision', 'pcb.listComponents', 'pcb.getComponentPads', 'pcb.select']);
	console.log('PASS pad mask UI guard, bound selection and each native UI step');
}

await main();
