import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metrics, shares } from '../../src/mathematics/metrics.js'
import { examples } from '../../src/experiments/scenarios.js'
import { cases } from '../cases.js'
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' vs ' + y)

import { byId, properties, neighbors } from '../../src/core/registry.js'
import { layout } from '../../src/atlas/layout.js'
import { chart, extent, comparison } from '../../src/visualizations/charts.js'
import { lesson } from '../../src/components/worked.js'
import { definition, proof, practice } from '../../src/components/lesson.js'
import { descriptiveRelations, bridges } from '../../content/relations/descriptive.js'
import { sets } from '../../src/experiments/series.js'
import { forecastValidationExamples } from '../../src/experiments/forecast-validation.js'
import { forecastValidationRelations } from '../../content/relations/forecast-validation.js'
import { samplingExamples } from '../../src/experiments/sampling.js'
import { samplingRelations } from '../../content/relations/sampling.js'
import { probabilityExamples } from '../../src/experiments/probability.js'
import { probabilityRelations } from '../../content/relations/probability.js'
import { expansionExamples } from '../../src/experiments/descriptive-expansion.js'
import { expansionRelations } from '../../content/relations/descriptive-expansion.js'
import { kinds, relations } from '../../content/relations/forecasting.js'
const concepts = [...byId.values()]

test('Content, proof, map, quiz and scenario links', () => {
  assert.deepEqual(
    concepts.filter((c) => !c.theme).map((c) => c.id),
    ['error', 'me', 'mae', 'rmse', 'mape', 'wape'],
  )
  assert.equal(relations.length, 8)
  for (const edge of relations) assert.ok(kinds.includes(edge.kind))
  const used = new Set()
  for (const c of concepts) {
    assert.ok(layout[c.id] && neighbors.get(c.id).length)
    assert.ok(c.quiz.choices[c.quiz.answer])
    for (const item of [c.quiz, c.challenge]) {
      assert.ok(item.hint && item.why)
      if (item.calculation) assert.ok(examples[item.calculation])
      else assert.ok(c.properties.includes(item.ref || c.lead))
    }
    const presets = forecastValidationExamples[c.id] ?? samplingExamples[c.id] ?? probabilityExamples[c.id] ?? expansionExamples[c.id] ?? (c.theme ? sets : examples)
    assert.ok(presets[c.application.preset], c.id)
    assert.ok(c.properties.includes(c.lead))
    assert.ok(c.properties.includes(c.challenge.ref))
    assert.ok(c.challenge.choices[c.challenge.answer])
    for (const key of c.properties) {
      used.add(key)
      const entry = properties.get(key)
      assert.ok(entry.claim && entry.proof.length && entry.example)
      if (entry.series) assert.ok(presets[entry.series], key)
      for (const [value] of entry.tests ?? []) {
        assert.ok(examples[value] || ['ten', 'shift'].includes(value))
      }
    }
    assert.doesNotMatch(practice(c.id), /undefined/)
  }
  assert.deepEqual(used, new Set(properties.keys()))
  for (const { id } of concepts) {
    for (const s of [definition(id), proof(id)]) {
      assert.ok(s.includes('katex-html'), id + ' is missing rendered math')
      assert.doesNotMatch(s, /katex-error|undefined|NaN/)
    }
  }
})
test(
  'Chart scales and worked examples (' +
    cases.length * concepts.filter((c) => !c.theme).length +
    ' pairs)',
  () => {
    for (const [y, f] of cases) {
      const m = metrics(y, f),
        d = y.map((n, i) => n - f[i])
      assert.doesNotMatch(comparison(m), /Infinity|NaN|undefined/)
      for (const { id } of concepts.filter((c) => !c.theme)) {
        const plot = chart(id, m),
          html = lesson(m, id)
        assert.doesNotMatch(plot + html, /NaN|Infinity|undefined|\bnull\b|width:-|katex-error/)
        assert.equal(html.includes('定義できません'), m[id] === null)
        assert.ok(html.includes('<math'))
        if (id.endsWith('ape')) {
          const parts = shares(m, id)
          if (m[id] !== null)
            close(
              parts.reduce((s, r) => s + r.part, 0),
              m[id],
            )
          if (!y.includes(0)) parts.forEach((r) => close(r.part, r.weight * r.rate))
        } else {
          const max = Math.max(1, extent(m, id))
          const rows = plot.split('class="mark">').slice(1)
          assert.equal(rows.length, 3)
          rows.forEach((r, i) => {
            const widths = [...r.split('</button>')[0].matchAll(/width:([\d.]+)%/g)]
            if (id === 'error') {
              close((+widths[0][1] * max) / 100, y[i])
              close((+widths[1][1] * max) / 100, f[i])
            } else {
              close((+widths[0][1] * max) / (id === 'me' ? 50 : 100), Math.abs(d[i]))
              if (id === 'rmse') close(+r.match(/height:([\d.]+)%/)[1], +widths[0][1])
            }
          })
        }
      }
    }
    assert.match(chart('rmse', metrics(...examples['完全予測']), null, 40), /最大の辺 0 個/)
  },
)

import { kinds as labels } from '../../content/glossary/kinds.js'

test('Property prerequisites, 7 roles, atlas destinations and link targets', () => {
  assert.equal(new Set(concepts.filter((c) => !c.theme).flatMap((c) => c.properties)).size, 28)
  assert.equal(descriptiveRelations.length, 3)
  assert.equal(bridges.length, 8)
  assert.equal(new Set(bridges.map((b) => b.source)).size, bridges.length)
  for (const { field } of bridges) assert.ok(['e', 'abs', 'y'].includes(field))
  assert.deepEqual(
    new Set([...properties.values()].map((p) => p.type)),
    new Set(Object.keys(labels)),
  )
  const check = (href) => {
    const [id, target] = href.split('/')
    assert.ok(
      byId.has(id) && (target === 'definition' || byId.get(id).properties.includes(target)),
      href,
    )
  }
  for (const { from, to, href, question, summary } of [...relations, ...descriptiveRelations, ...expansionRelations, ...probabilityRelations, ...samplingRelations, ...forecastValidationRelations]) {
    check(href)
    assert.ok([from, to].includes(href.split('/')[0]))
    assert.ok(question && summary)
  }
  for (const p of properties.values()) {
    const seen = new Set()
    assert.ok(p.level && p.priority)
    for (let q = p; q; q = q.from && properties.get(q.from)) {
      assert.ok(!seen.has(q.id), q.id)
      seen.add(q.id)
      if (q.from) assert.ok(properties.has(q.from))
    }
    for (const [link] of p.links ?? []) check(link)
    if (p.next) assert.equal(properties.get(p.next).from, p.id)
  }
})
