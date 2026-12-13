import { lessons } from '../../content/concepts/forecasting/index.js'
import { relations, kinds } from '../../content/relations/forecasting.js'
import { signedProperties } from '../../content/properties/signed.js'
import { absoluteProperties } from '../../content/properties/absolute.js'
import { percentageProperties } from '../../content/properties/percentage.js'

function indexUnique(entries) {
  const index = new Map()
  for (const entry of entries) {
    if (!entry.id || index.has(entry.id)) throw Error('Invalid or duplicate ID: ' + entry.id)
    index.set(entry.id, entry)
  }
  return index
}
export const properties = indexUnique([
  ...signedProperties,
  ...absoluteProperties,
  ...percentageProperties,
])
export const byId = indexUnique(lessons)
export const neighbors = new Map(lessons.map((c) => [c.id, []]))
for (const edge of relations) {
  const { from: a, to: b, kind: type, forward, reverse, href, summary } = edge
  if (!kinds.includes(type)) throw Error('Unknown relation type ' + type)
  if (!byId.has(a) || !byId.has(b)) throw Error('Unknown relation: ' + a + ' / ' + b)
  neighbors.get(a).push([byId.get(b), forward, type, [href, summary]])
  neighbors.get(b).push([byId.get(a), reverse, type, [href, summary]])
}
