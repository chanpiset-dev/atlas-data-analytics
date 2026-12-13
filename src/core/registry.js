import { forecastValidation } from '../../content/concepts/forecast-validation/index.js'
import { forecastValidationRelations } from '../../content/relations/forecast-validation.js'
import { forecastValidationProperties } from '../../content/properties/forecast-validation.js'
import { sampling } from '../../content/concepts/sampling/index.js'
import { samplingRelations } from '../../content/relations/sampling.js'
import { samplingProperties } from '../../content/properties/sampling.js'
import { probability } from '../../content/concepts/probability/index.js'
import { probabilityRelations } from '../../content/relations/probability.js'
import { probabilityProperties } from '../../content/properties/probability.js'
import { aggregation } from '../../content/concepts/aggregation/index.js'
import { distribution } from '../../content/concepts/distribution/index.js'
import { expansionRelations } from '../../content/relations/descriptive-expansion.js'
import { expansionProperties } from '../../content/properties/descriptive-expansion.js'
import { descriptive } from '../../content/concepts/descriptive/index.js'
import { descriptiveRelations, bridges } from '../../content/relations/descriptive.js'
import { descriptiveProperties } from '../../content/properties/descriptive.js'
import { lessons as forecasting } from '../../content/concepts/forecasting/index.js'
import { relations as forecastRelations, kinds } from '../../content/relations/forecasting.js'
import { signedProperties } from '../../content/properties/signed.js'
import { absoluteProperties } from '../../content/properties/absolute.js'
import { percentageProperties } from '../../content/properties/percentage.js'

export const lessons = [...forecasting, ...descriptive, ...aggregation, ...distribution, ...probability, ...sampling, ...forecastValidation]
export const relations = [...forecastRelations, ...descriptiveRelations, ...expansionRelations, ...probabilityRelations, ...samplingRelations, ...forecastValidationRelations]
export const themeOf = (id) => byId.get(id)?.theme || 'forecasting'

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
  ...descriptiveProperties,
  ...expansionProperties,
  ...probabilityProperties,
  ...samplingProperties,
  ...forecastValidationProperties,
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

for (const { source, target } of bridges) {
  const [id, property] = source.split('/')
  if (!byId.get(id)?.properties.includes(property) || !byId.has(target))
    throw Error('Unknown bridge: ' + source)
}
