import { applicationDecisions } from '../../content/concepts/application-decisions.js'
import { timeline } from '../visualizations/learning.js'
import { tex, eq, prose, title, sub, act, inline } from './formula.js'
import { notation, average } from '../../content/concepts/descriptive/index.js'
import { byId } from '../core/registry.js'
import { modelTable, mountModels, costTable, mountCosts } from './application.js'
import { proof, initProperties } from './properties.js'
import { hasIntroPreview, introPreview, introApplication, introComparison } from './intro-prototype.js'
export { proof }
export function symbols(k) {
  const c = byId.get(k)
  if (c.experiment === 'summary') return prose(c.definition.symbols)
  if (c.theme === 'descriptive')
    return (
      prose(notation) +
      (k === 'median' ? '' : prose(average)) +
      (k === 'variance' ? eq(byId.get('mean').definition.formula) : '') +
      (c.definition.symbols ? prose(c.definition.symbols) : '')
    )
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
  const preview = hasIntroPreview(k)
  const opening = preview
    ? introPreview(k)
    : title(byId.get(k).q) + prose(definition.text)
  return (
    opening +
    (preview ? introComparison(k) : '') +
    sub('記号と前提') +
    symbols(k) +
    (k === 'error' ? '' : '<div class="card">' + eq(definition.formula) + '</div>') +
    (definition.equivalent
      ? sub('「分布に収束する」の意味') +
        prose(tex`矢印の @d@ は分布収束を表します。どの実数 @z@ についても、@Z_n@ が @z@ 以下に入る確率は、標準正規分布で同じ値以下に入る確率 @\Phi(z)@ に近づきます。`) +
        eq(definition.equivalent)
      : '') +
    (preview && !byId.get(k).readerLesson ? '' : sub('読み方') + prose(definition.reading)) +
    `<button class="action" data-go="worked">${preview ? '具体例で計算を見る' : '今のデータで計算する'} →</button>`
  )
}
export function practice(k, openComparison) {
  if (hasIntroPreview(k)) {
    const { comparison } = byId.get(k).application
    const examples = comparison ? modelTable(comparison) : k === 'mae' ? costTable() : ''
    const relatedMetric = k === 'mape' ? 'wape' : 'mape'
    const link = comparison
      ? '<a class="action" data-model-comparison href="#' + relatedMetric + '/use">同じ予測を' + relatedMetric.toUpperCase() + 'で見る →</a>'
      : ''
    return introApplication(k) + (examples
      ? '<details' + (openComparison ? ' open' : '') + '><summary>別の予測を比較する</summary>' + examples + link + '</details>'
      : '')
  }
  const { goal, example, reading, limit, preset, comparison } = byId.get(k).application
  const [comparisonPoint, decision] = applicationDecisions[k]
  const use = sub('何を比べるか') + prose(comparisonPoint) + sub('判断にどう使うか') + prose(decision)
  if (byId.get(k).theme === 'descriptive' || byId.get(k).experiment === 'summary')
    return (
      title(goal) +
      prose(example) +
      sub('どう読み取るか') +
      prose(reading) +
      use + sub('判断の前に') +
      prose(limit) +
      `<button class="action" data-series="${preset}">事例を試す →</button>`
    )
  return (
    title(goal) +
    prose(example) +
    (k === 'error' ? timeline([71, 82, 77, 87, 91, 80], {
      split: 5, forecasts: [{ origin: 5, target: 6, actual: 80, prediction: 100 }],
      title: '週次販売の予測を検証する',
      note: '第6週は実績80個、予測100個。販売実績から予測を引くと−20個。'
    }) : '') +
    (comparison ? modelTable(comparison) : k === 'mae' ? costTable() : '') +
    (comparison
      ? `<details><summary>初期値で${k === 'mape' ? 'Model X を選ぶ決め手は、どちらの商品の誤差率？' : 'Model Y を選ぶ決め手は、どちらの商品の修正数？'}</summary>${prose(reading)}</details><a class="action" href="#${k === 'mape' ? 'wape' : 'mape'}/use">同じ予測を${k === 'mape' ? 'WAPE' : 'MAPE'}で見る →</a>`
      : sub(k === 'mae' ? '差が生まれる条件' : 'どう読み取るか') + prose(reading)) +
    use + sub('判断の前に') +
    prose(limit) +
    (comparison
      ? ''
      : act(preset, k === 'mae' || k === 'rmse' ? '配分を変えて指標を見る' : '事例を試す'))
  )
}
const $ = (s) => document.querySelector(s)
export function teach(k, openComparison) {
  $('#definition').innerHTML =
    definition(k) + '<button class="action" data-go="proof">性質を見る →</button>'
  $('#proof').innerHTML = proof(k)
  $('#use').innerHTML = practice(k, openComparison)

  initProperties($('#proof'))
  const c = byId.get(k)
  mountModels($('#use'), c.application.comparison)
  const costs = $('#use .cost-case')
  if (costs) mountCosts(costs)
  const questions = [c.quiz, c.challenge, c.readerLesson?.question].filter(Boolean)
  $('#quiz').innerHTML =
    '<small>確認問題 · 実験データとは独立</small>' +
    questions
      .map(
        ({ prompt, choices }, i) =>
          `<section class="exercise"><h3>${i + 1}　${inline(prompt)}</h3>${choices.map((o) => '<button>' + inline(o) + '</button>').join('')}<p role="status"></p></section>`,
      )
      .join('')
  $('#quiz')
    .querySelectorAll('.exercise')
    .forEach((section, i) => {
      const { answer, why, ref, calculation, hint, choices } = questions[i]
      const status = section.querySelector('[role]')
      const buttons = [...section.querySelectorAll('button')]
      const explore = c.readerLesson?.question === questions[i]
        ? '<button data-go="use">応用を読み直す →</button>'
        : calculation
        ? `<button data-try="${calculation}">同じ数値で計算を追う →</button>`
        : `<button data-property="${ref || c.lead}">性質と実験を見る →</button>`
      buttons.forEach(
        (button, j) =>
          (button.onclick = () => {
            buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
            const correct = j === answer
            const badge = correct ? '<strong>○ 正解</strong>' : '<strong>× 不正解</strong>'
            section.dataset.result = correct ? 'correct' : 'incorrect'
            function explain() {
              status.innerHTML =
                badge +
                '<span>' +
                (correct ? '' : '答えは「' + inline(choices[answer]) + '」。') +
                inline(why) +
                '</span>' +
                explore
            }
            if (correct) return explain()
            status.innerHTML =
              badge +
              '<span>ヒント　' +
              inline(hint) +
              '</span><button class="retry">もう一度</button><button class="explain">解説を見る</button>'
            status.querySelector('.retry').onclick = () => {
              buttons.forEach((b) => b.removeAttribute('aria-pressed'))
              delete section.dataset.result
              status.replaceChildren()
              buttons[0].focus()
            }
            status.querySelector('.explain').onclick = () => {
              explain()
              status.querySelector('button').focus({ preventScroll: true })
            }
          }),
      )
    })
}
