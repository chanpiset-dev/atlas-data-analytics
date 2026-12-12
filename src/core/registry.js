import { lessons } from '../../content/concepts/forecasting/index.js'
import { relations } from '../../content/relations/forecasting.js'
import { errorProof, meProof } from '../../content/properties/signed.js'
import { maeProof, rmseProof } from '../../content/properties/absolute.js'
import { mapeProof, wapeProof } from '../../content/properties/percentage.js'

function indexUnique(entries) {
  const index = new Map()
  for (const entry of entries) {
    if (!entry.id || index.has(entry.id)) throw Error('Invalid or duplicate ID: ' + entry.id)
    index.set(entry.id, entry)
  }
  return index
}
export const properties = indexUnique([
  errorProof,
  meProof,
  maeProof,
  rmseProof,
  mapeProof,
  wapeProof,
])
export const byId = indexUnique(lessons)
export const neighbors = new Map(lessons.map((c) => [c.id, []]))
for (const [a, b, forward, reverse, type] of relations) {
  if (!byId.has(a) || !byId.has(b)) throw Error('Unknown relation: ' + a + ' / ' + b)
  neighbors.get(a).push([byId.get(b), forward, type])
  neighbors.get(b).push([byId.get(a), reverse, type])
}
