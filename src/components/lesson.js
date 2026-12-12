import { tex, eq, prose, title, sub, act } from './formula.js'
import { byId } from '../core/registry.js'
import { modelTable, mountModels } from './application.js'
import { proof, initProperties } from './properties.js'
export { proof }
export function symbols(k) {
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
    title(byId.get(k).q) +
    prose(definition.text) +
    sub('記号と前提') +
    symbols(k) +
    (k === 'error' ? '' : '<div class="card">' + eq(definition.formula) + '</div>') +
    sub('読み方') +
    prose(definition.reading) +
    '<button class="action" data-go="worked">今のデータで計算する →</button>'
  )
}
export function practice(k) {
  const { goal, example, limit, preset, comparison } = byId.get(k).application
  return (
    title(goal) +
    sub(comparison ? '2商品でモデルを選ぶ' : '独立した例') +
    (comparison ? modelTable(comparison) : prose(example)) +
    sub('判断の前に') +
    prose(limit) +
    (comparison ? '' : act(preset, '事例を試す'))
  )
}
const $ = (s) => document.querySelector(s)
export function teach(k) {
  $('#definition').innerHTML =
    definition(k) + '<button class="action" data-go="proof">この指標の性質を見る →</button>'
  $('#proof').innerHTML = proof(k)
  $('#use').innerHTML = practice(k)

  initProperties($('#proof'))
  const c = byId.get(k)
  mountModels($('#use'), c.application.comparison)
  $('#quiz').innerHTML =
    '<small>確認問題 · 実験データとは独立</small>' +
    [c.quiz, c.challenge]
      .map(
        ({ prompt, choices }, i) =>
          `<section class="exercise"><h3>${i + 1}　${prompt}</h3>${choices.map((o) => '<button>' + o + '</button>').join('')}<p role="status"></p></section>`,
      )
      .join('')
  $('#quiz')
    .querySelectorAll('.exercise')
    .forEach((section, i) => {
      const { answer, why, ref } = i ? c.challenge : c.quiz
      const pid = ref || c.lead
      section.querySelectorAll('button').forEach(
        (b, j) =>
          (b.onclick = () => {
            section.querySelector('[role]').innerHTML =
              (j === answer ? '正解。' : 'もう一度確認。') +
              why +
              `<br><button data-property="${pid}">理由と実験を見る →</button>`
          }),
      )
    })
}
