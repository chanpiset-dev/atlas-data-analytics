import { tex, eq, prose, title, sub, act } from './formula.js'
import { byId, properties } from '../core/registry.js'
import { comparisons } from '../../content/concepts/forecasting/index.js'
import { proofNotation } from '../../content/glossary/symbols.js'
function symbols(k) {
  return (
    prose(tex`同一週の @n@ 商品を扱う。@n@ は正の整数で、商品番号を @i=1,\ldots,n@ とする。`) +
    prose(
      tex`商品 @i@ の実績を @y_i@、予測を @\hat y_i@ とする。両方とも同じ単位の非負の有限値とする。`,
    ) +
    prose(tex`誤差 @e_i@ を次の差で定める。`) +
    eq(byId.get('error').definition.formula) +
    (k === 'error'
      ? ''
      : prose(
          tex`@\sum_{i=1}^n@ は全商品についての和。` +
            (k === 'me'
              ? ''
              : k === 'rmse'
                ? tex`@e_i^2@ は誤差の二乗、@\sqrt{\phantom{a}}@ は非負の平方根を表す。`
                : tex`@|e_i|@ は誤差の絶対値。`),
        )) +
    (k.endsWith('ape')
      ? prose(
          (k === 'mape'
            ? tex`全商品で @y_i>0@ が必要。`
            : tex`総実績 @\sum_{i=1}^n y_i>0@ が必要。`) +
            tex`添字 @\%@ は比率を100倍した百分率の数値を表す。`,
        )
      : '')
  )
}
export function definition(k) {
  const definition = byId.get(k).definition
  return (
    title('定義') +
    prose(definition.text) +
    sub('記号と前提') +
    symbols(k) +
    (k === 'error' ? '' : '<div class="card">' + eq(definition.formula) + '</div>') +
    sub('読み方') +
    prose(definition.reading) +
    '<button class="action" data-go="worked">今のデータで計算する →</button>'
  )
}
const renderers = { title, sub, eq, prose, act }
export function proof(k) {
  return (
    prose(proofNotation) +
    byId
      .get(k)
      .properties.map((id) =>
        properties
          .get(id)
          .blocks.map(([kind, ...args]) => renderers[kind](...args))
          .join(''),
      )
      .join('')
  )
}
function comparisonTable(id) {
  if (!id) return ''
  const { caption, headers, rows, conclusion } = comparisons[id]
  return (
    '<table><caption>' +
    caption +
    '</caption><tr><th>' +
    headers.join('<th>') +
    rows.map((row) => '<tr><td>' + row.join('<td>')).join('') +
    '</table>' +
    prose(conclusion)
  )
}
export function practice(k) {
  const { goal, example, limit, preset, comparison } = byId.get(k).application
  return (
    title(goal) +
    sub('独立した例') +
    prose(example) +
    comparisonTable(comparison) +
    sub('判断の前に') +
    prose(limit) +
    act(preset, '3商品の実験へ')
  )
}
const $ = (s) => document.querySelector(s)
export function teach(k) {
  $('#definition').innerHTML =
    definition(k) + '<button class="action" data-go="proof">性質を証明する →</button>'
  $('#proof').innerHTML = proof(k)
  $('#use').innerHTML = practice(k)
  const { prompt: q, choices: opts, answer, why } = byId.get(k).quiz
  $('#quiz').innerHTML =
    '<small>確認問題 · 実験データとは独立</small>' +
    title(q) +
    opts.map((o) => '<button>' + o + '</button>').join('') +
    '<p role="status"></p>'
  $('#quiz')
    .querySelectorAll('button')
    .forEach(
      (b, i) =>
        (b.onclick = () =>
          ($('#quiz [role]').textContent = (i === answer ? '正解。' : 'もう一度確認。') + why)),
    )
}
