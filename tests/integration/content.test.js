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
import { kinds, relations } from '../../content/relations/forecasting.js'
const concepts = [...byId.values()]

test('Content, proof, map, quiz and scenario links', () => {
  assert.deepEqual([...byId.keys()], ['error', 'me', 'mae', 'rmse', 'mape', 'wape'])
  assert.equal(relations.length, 8)
  for (const edge of relations) assert.ok(kinds.includes(edge[4]))
  const used = new Set()
  for (const c of concepts) {
    assert.ok(layout[c.id] && neighbors.get(c.id).length)
    assert.ok(c.quiz.choices[c.quiz.answer])
    assert.ok(examples[c.application.preset])
    assert.ok(c.properties.length)
    for (const key of c.properties) {
      used.add(key)
      for (const [type, value] of properties.get(key).blocks) {
        if (type === 'act') assert.ok(examples[value] || ['ten', 'shift'].includes(value))
      }
    }
    assert.doesNotMatch(practice(c.id), /undefined/)
  }
  assert.deepEqual(used, new Set(properties.keys()))
  for (const { id } of concepts) {
    for (const s of [definition(id), proof(id)]) {
      assert.ok(s.includes('katex-html'))
      assert.doesNotMatch(s, /katex-error|undefined|NaN/)
    }
  }
})
test('Chart scales and worked examples (' + cases.length * concepts.length + ' pairs)', () => {
  for (const [y, f] of cases) {
    const m = metrics(y, f),
      d = y.map((n, i) => n - f[i])
    assert.doesNotMatch(comparison(m), /Infinity|NaN|undefined/)
    for (const { id } of concepts) {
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
})
