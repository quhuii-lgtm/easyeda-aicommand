import { parseSourceLog } from './sourcelog'

const observedColors = new Map<number, [string, string]>([
	[19, ['#386d7d', '#39503f']],
	[24, ['#a.492f', '#0a492f']],
])
const defaultPhysicalLayers = new Set([1, 2, 3, 4, 7, 8])
const defaultDisplayRecords = new Set(['0-BOARDSHAPE', '0-DRC', '0-PARTITION', '0-PROHIBITEDREGION']
	.map(name => JSON.stringify(['PRIMITIVE', name, 0])))
const recordTypes = new Set(['LAYER', 'LAYER_PHYS', 'PRIMITIVE'])
const knownLayerIds = new Map([
	...[...observedColors.keys()].map(id => [JSON.stringify(['LAYER', id]), id] as const),
	...[...defaultPhysicalLayers].map(id => [JSON.stringify(['LAYER_PHYS', id]), id] as const),
])

function isData(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** Compare-only adaptations for the tested 4.1.105 save/reopen output. The editor source is never written. */
export function normalizeObservedReopenDefaults(expectedSource: string, actualSource: string, editorVersion: string | null) {
	const details: Array<{
		recordType: string
		recordId: string
		field: string
		before: unknown
		after?: unknown
		afterPresent: boolean
		reason: string
	}> = []
	if (!editorVersion || !/^4\.1\.105(?:[.+-]|$)/.test(editorVersion))
		return { source: actualSource, details }

	const expected = parseSourceLog(expectedSource)
	const actual = parseSourceLog(actualSource)
	if (expected.docType !== 'PCB' || actual.docType !== 'PCB' || expected.uuid !== actual.uuid)
		return { source: actualSource, details }

	const originals = new Map(expected.records
		.filter(record => recordTypes.has(record.header.type))
		.map(record => [`${record.header.type}:${record.header.id}`, record.data]))
	const lines = actual.records.map((record) => {
		const { type, id } = record.header
		if (typeof id !== 'string' || !recordTypes.has(type) || !isData(record.data))
			return record.raw
		const prior = originals.get(`${type}:${id}`)
		if (!isData(prior))
			return record.raw

		const data = { ...record.data }
		const startCount = details.length
		const restore = (field: string, reason: string) => {
			details.push({ recordType: type, recordId: id, field, before: prior[field], after: data[field],
				afterPresent: Object.hasOwn(data, field), reason })
			data[field] = prior[field]
		}
		if (type === 'LAYER' || type === 'LAYER_PHYS') {
			const layerId = knownLayerIds.get(id)
			if (layerId === undefined || id !== JSON.stringify([type, layerId]))
				return record.raw
			if (type === 'LAYER') {
				const colors = observedColors.get(layerId)
				if (colors && prior.inactiveColor === colors[0] && data.inactiveColor === colors[1])
					restore('inactiveColor', `第 ${layerId} 层非活动显示颜色由 ${colors[0]} 变为 ${colors[1]}`)
			}
			else if (prior.material === null && data.material === null) {
				for (const field of ['permittivity', 'lossTangent']) {
					if (prior[field] === null && data[field] === 0)
						restore(field, `第 ${layerId} 层未填材料的默认 ${field} 由空值写为 0`)
				}
			}
		}
		else if (defaultDisplayRecords.has(id) && prior.display === true && !Object.hasOwn(data, 'display')) {
			restore('display', `编辑器显示记录 ${id} 省略默认 display:true`)
		}
		return details.length === startCount ? record.raw : `${JSON.stringify(record.header)}||${JSON.stringify(data)}|`
	})
	return { source: details.length ? lines.join('\n') : actualSource, details }
}
