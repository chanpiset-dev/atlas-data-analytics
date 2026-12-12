import { lessons } from '../../content/concepts/forecasting/index.js'
import { relations, paths } from '../../content/relations/forecasting.js'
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
for (const [i, [a, b, forward, reverse, type]] of relations.entries()) {
  if (!byId.has(a) || !byId.has(b)) throw Error('Unknown relation: ' + a + ' / ' + b)
  neighbors.get(a).push([byId.get(b), forward, type, paths[i]])
  neighbors.get(b).push([byId.get(a), reverse, type, paths[i]])
}
