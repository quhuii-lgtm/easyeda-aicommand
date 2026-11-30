import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import process from 'node:process';

const categories = new Set(['silk-to-pad', 'silk-to-hole']);
const sides = new Set(['top', 'bottom']);

function requireValue(condition, message) {
	if (!condition)
		throw new Error(message);
}

function finiteTuple(value, length) {
	return Array.isArray(value) && value.length === length && value.every(Number.isFinite);
}

function contains([left, bottom, right, top], [x, y]) {
	return x >= left && x <= right && y >= bottom && y <= top;
}

function assertPackage(binding, digest) {
	requireValue(binding?.packageSha256?.toLowerCase() === digest, '证据与送检制造包 SHA-256 不一致');
	for (const key of ['project', 'board', 'revision']) {
		requireValue(typeof binding[key] === 'string' && binding[key].trim(), `缺少版次绑定 ${key}`);
	}
}

function correlate(report, geometry, packageSha256) {
	assertPackage(report, packageSha256);
	assertPackage(geometry, packageSha256);
	requireValue(['project', 'board', 'revision'].every(key => report[key] === geometry[key]), '报告与几何证据的工程、板卡或修订不一致');
	requireValue(typeof report.reportId === 'string' && report.reportId.trim(), '缺少原报告编号');
	requireValue(Array.isArray(report.rows) && Array.isArray(geometry.witnesses), '缺少官网明细或制造几何证据列表');
	for (const item of geometry.witnesses) {
		requireValue(sides.has(item.side) && categories.has(item.category), '制造证据的板面或类别不受支持');
		requireValue(finiteTuple(item.silkBoundsMm, 4) && item.silkBoundsMm[0] <= item.silkBoundsMm[2] && item.silkBoundsMm[1] <= item.silkBoundsMm[3], '制造证据缺少有效的丝印轮廓范围');
		requireValue(Number.isFinite(item.gapMm) && item.gapMm >= 0 && typeof item.evidence === 'string' && item.evidence.trim(), '制造证据缺少实测净距或来源');
	}
	const rows = report.rows.map((row) => {
		requireValue(row.original !== null && row.original !== undefined, '缺少原始报告行');
		const locate = row.coordinateBasis === 'single-board-gerber-mm' && row.positionRole === 'silkscreen'
			&& finiteTuple(row.positionMm, 2) && sides.has(row.side) && categories.has(row.category);
		const candidates = locate
			? geometry.witnesses.filter(item => item.side === row.side && item.category === row.category
				&& contains(item.silkBoundsMm, row.positionMm))
			: [];
		const status = !locate ? 'missing-position-evidence' : candidates.length === 1 ? 'candidate' : candidates.length ? 'ambiguous' : 'no-local-candidate';
		return { original: row.original, side: row.side, category: row.category, positionMm: row.positionMm, status, candidates };
	});
	return {
		reportId: report.reportId,
		project: report.project,
		board: report.board,
		revision: report.revision,
		packageSha256,
		summaryEvidence: report.summaryEvidence ?? null,
		rows,
		coverage: rows.length ? 'supplied-rows-only' : 'no-official-detail-rows',
		meaning: '坐标落在同面、同类别的丝印几何范围内仅提供候选。单一候选也不能用于官网销项。',
	};
}

async function readJson(path) {
	return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
}

async function main(paths) {
	if (paths.length !== 3) {
		console.error('用法：node correlate-dfm-silkscreen.mjs 官网明细.json 制造见证.json 同版送检Gerber.zip');
		process.exitCode = 2;
		return;
	}
	const [report, geometry, archive] = await Promise.all([readJson(paths[0]), readJson(paths[1]), readFile(paths[2])]);
	const hash = createHash('sha256').update(archive).digest('hex');
	console.log(JSON.stringify(correlate(report, geometry, hash), null, 2));
}

main(process.argv.slice(2)).catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
