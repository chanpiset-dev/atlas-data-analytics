import { comparePair } from '../mathematics/metrics.js'
import { fmt } from '../core/format.js'
import { comparisons } from '../../content/concepts/forecasting/index.js'
export function modelTable(id) {
  const { actual, models } = comparisons[id]
  return `<div class="pair-case card"><small>実績　A ${actual[0]} 個 ／ B ${actual[1]} 個</small>
 <table><caption>予測を編集して比較（個）</caption><thead><tr><th>モデル</th><th>A</th><th>B</th></tr></thead>
 <tbody>${models.map(([name, ...values]) => `<tr><th>${name}</th>${values.map((v, i) => `<td><input type="number" aria-label="${name} の予測 ${'AB'[i]}" required min="0" max="9999" value="${v}"></td>`).join('')}</tr>`).join('')}</tbody></table>
 <div role="status"></div><button class="action" data-reset-model>事例をリセット</button></div>`
}
export function mountModels(root, id) {
  const box = root.querySelector('.pair-case')
  if (!box) return
  const { actual, models } = comparisons[id]
  const result = box.querySelector('[role=status]')
  const inputs = [...box.querySelectorAll('input')]
  function update() {
    if (inputs.some((el) => !el.validity.valid)) {
      result.textContent = '0〜9999の整数を入力してください。'
      return
    }
    const scores = models.map((_, i) =>
      comparePair(
        actual,
        inputs.slice(i * 2, i * 2 + 2).map((el) => el.valueAsNumber),
      ),
    )
    const winner = (k) =>
      scores[0][k] === scores[1][k] ? '同点' : scores[0][k] < scores[1][k] ? '甲' : '乙'
    result.innerHTML = `<table><caption>絶対誤差と評価（小さい方が良い）</caption>
 <tr><th>モデル</th><th>率（A・B）<br>絶対誤差計</th><th>MAPE</th><th>WAPE</th></tr>
 ${scores.map(({ abs, mape, wape }, i) => `<tr><th>${models[i][0]}</th><td>${abs.map((a, j) => fmt((100 * a) / actual[j]) + '%').join('・')}<br>${abs[0] + abs[1]} 個</td><td>${fmt(mape)}%</td><td>${fmt(wape)}%</td></tr>`).join('')}</table>
 <p>各商品の率を等しく評価すると<b>${winner('mape')}</b>、ずれの合計で評価すると<b>${winner('wape')}</b>。</p><small>欠品と余剰で単価が異なる場合は、費用も別に比べます。</small>`
  }
  box.oninput = update
  box.querySelector('button').onclick = () => {
    inputs.forEach((el) => (el.value = el.defaultValue))
    update()
  }
  update()
}
