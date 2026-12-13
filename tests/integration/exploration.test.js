import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paths } from '../../content/relations/exploration.js'
import { bridges } from '../../content/relations/descriptive.js'
import { forecastValidationPaths } from '../../content/relations/forecast-validation.js'
import { samplingPaths } from '../../content/relations/sampling.js'
import { probabilityPaths } from '../../content/relations/probability.js'
import { expansionPaths } from '../../content/relations/descriptive-expansion.js'
import { byId, lessons, properties, themeOf } from '../../src/core/registry.js'
import { overviewIndex } from '../../src/atlas/universe.js'
import { themes } from '../../src/atlas/layout.js'
import { searchResults } from '../../src/atlas/search.js'

function hits(term) {
  const links = [...searchResults(term).matchAll(/href="#([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(links).size, links.length, term)
  for (const link of links) {
    const [id, part] = link.split('/')
    assert.ok(byId.has(id), link)
    if (part && part !== 'definition')
      assert.ok(properties.has(part) && byId.get(id).properties.includes(part), link)
  }
  return links
}

test('One question per existing bridge, reachable via its exact text', () => {
  assert.equal(bridges.length, 8)
  assert.deepEqual(new Set(paths.filter((p) => p.field).map((p) => p.source)), new Set(bridges.map((b) => b.source)))
  assert.deepEqual(paths.filter((p) => !p.field), [...expansionPaths, ...probabilityPaths, ...samplingPaths, ...forecastValidationPaths])
  assert.equal(new Set(paths.map((p) => p.source)).size, paths.length)
  for (const p of paths) {
    assert.notEqual(themeOf(p.from), themeOf(p.target))
    assert.ok(hits(p.question).includes(p.source))
  }
})

test('Exact names, aliases, everyday language and shared properties', () => {
  for (const c of lessons) assert.equal(hits(c.key)[0], c.id)
  for (const [term, expected] of [
    ['平均', 'mean'],
    ['ＭＡＥ', 'mae'],
    ['真ん中', 'median'],
    ['ばらつき', 'mae/A2 rmse/R2'],
    ['等しい', 'mae/A3 rmse/R3 wape/W5'],
    ['ゼロ', 'mape/P5 wape/W4'],
  ]) {
    const links = hits(term)
    for (const id of expected.split(' ')) assert.ok(links.includes(id), term + ' ' + id)
  }
})

test('Real catalog, legacy placement and a synthetic 8-field index with 300 IDs', () => {
  const actual = overviewIndex(lessons, themes, paths[0])
  assert.deepEqual(actual.visible, [paths[0].from, paths[0].target])
  const actualIds = actual.fields.flatMap(([id, f]) => {
    assert.deepEqual(new Set(f.ids), new Set(Object.keys(themes[id].layout)))
    return f.ids
  })
  assert.equal(actualIds.length, lessons.length)
  assert.deepEqual(new Set(actualIds), new Set(lessons.map((c) => c.id)))
  const { forecasting, descriptive } = themes
  const legacy = lessons.filter((c) => ['forecasting', 'descriptive'].includes(themeOf(c.id)))
  const previouslyPlaced = overviewIndex(legacy, { forecasting, descriptive }, paths[0])
  assert.equal(previouslyPlaced.visible.length, 9)
  assert.deepEqual(previouslyPlaced.fields.map(([, f]) => f.ids.length), [6, 3])
  const fields = Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['f' + i, {}]))
  const mock = Array.from({ length: 300 }, (_, i) => ({ theme: 'f' + (i % 8), id: 'c' + i }))
  const index = overviewIndex([...mock, mock[0]], fields, { from: 'c10', target: 'c299' })
  assert.deepEqual(index.visible, ['c10', 'c299'])
  const all = index.fields.flatMap(([, f]) => f.ids)
  assert.equal(all.length, 300)
  assert.deepEqual(new Set(all), new Set(mock.map((c) => c.id)))
})
