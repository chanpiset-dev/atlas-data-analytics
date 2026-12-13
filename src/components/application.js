import { comparePair } from '../mathematics/metrics.js'
import { fmt } from '../core/format.js'
import { comparisons } from '../../content/concepts/forecasting/index.js'
// Two-product scenarios share edits for the lifetime of this page.
const savedForecasts = new Map()
export function modelTable(id) {
  const { actual, models } = comparisons[id]
  return `<div class="pair-case card">
  <table class="forecasts"><caption>実績と予測（個）<small>予測は編集できます</small></caption>
  <thead><tr><th scope="col">数量</th><th scope="col">商品A</th><th scope="col">商品B</th></tr></thead>
  <tbody><tr class="actuals"><th scope="row">実績</th>${actual.map((v) => `<td>${v}</td>`).join('')}</tr>
  ${models.map(([name, ...values], index) => `<tr data-model ${index === 2 ? 'hidden' : ''}><th scope="row">${name}</th>${values.map((v, i) => `<td><input type="number" aria-label="${name}の商品${'AB'[i]}の予測" inputmode="numeric" required min="0" max="9999" value="${v}"><small></small></td>`).join('')}</tr>`).join('')}</tbody></table>
  <div class="model-actions"><button data-toggle-model aria-pressed="false">＋ Model Z を追加</button><button data-reset-model>初期値に戻す</button></div>
  <div role="status"></div></div>`
}
export function mountModels(root, id) {
  const box = root.querySelector('.pair-case')
  if (!box) return
  const { actual, models } = comparisons[id]
  const result = box.querySelector('[role=status]')
  const rows = [...box.querySelectorAll('[data-model]')]
  const inputs = [...box.querySelectorAll('input')]
  const toggle = box.querySelector('[data-toggle-model]')
  const previous = savedForecasts.get(id)
  let expanded = previous?.expanded ?? false
  inputs.forEach((el, i) => (el.value = previous?.values[i] ?? el.defaultValue))
  function update() {
    rows[2].hidden = !expanded
    toggle.setAttribute('aria-pressed', String(expanded))
    toggle.textContent = expanded ? '− Model Z を隠す' : '＋ Model Z を追加'
    savedForecasts.set(id, { expanded, values: inputs.map((el) => el.value) })
    const visible = rows.filter((row) => !row.hidden)
    for (const [i, el] of inputs.entries()) {
      const y = actual[i % actual.length]
      el.nextElementSibling.textContent = el.validity.valid
        ? '絶対誤差率 ' + fmt((100 * Math.abs(el.valueAsNumber - y)) / y) + '%'
        : '範囲外'
    }
    if (visible.some((row) => row.querySelector(':invalid'))) {
      result.textContent = '予測は0〜9999の整数で入力してください。'
      return
    }
    const scores = visible.map((row, i) => ({
      name: models[i][0],
      ...comparePair(
        actual,
        [...row.querySelectorAll('input')].map((el) => el.valueAsNumber),
      ),
    }))
    const best = (k) => Math.min(...scores.map((s) => s[k]))
    const leaders = (k) => scores.filter((s) => s[k] === best(k)).map((s) => s.name)
    const winner = (k) => leaders(k).join('・') + (leaders(k).length > 1 ? '（同点）' : '')
    const cell = (s, k) => `<td class="${s[k] === best(k) ? 'best' : ''}">${fmt(s[k])}%</td>`
    result.innerHTML = `<table class="ranking"><caption>指標別の比較　<small>小さいほど良い</small></caption>
   <thead><tr><th scope="col">モデル</th><th scope="col">絶対誤差計</th><th scope="col">MAPE</th><th scope="col">WAPE</th></tr></thead>
   <tbody>${scores.map((s) => `<tr><th scope="row">${s.name}</th><td>${s.abs[0] + s.abs[1]} 個</td>${cell(s, 'mape')}${cell(s, 'wape')}</tr>`).join('')}</tbody></table>
   <p>商品別の率を等しく見ると <b>${winner('mape')}</b>、ずれの合計で見ると <b>${winner('wape')}</b> が最小です。</p>`
  }
  box.oninput = update
  toggle.onclick = () => {
    expanded = !expanded
    update()
  }
  box.querySelector('[data-reset-model]').onclick = () => {
    expanded = false
    inputs.forEach((el) => (el.value = el.defaultValue))
    update()
  }
  update()
}

export function costTable() {
  return `<div class="card cost-case">
 <label>商品Cの修正単価 <output></output><input aria-label="商品Cの修正単価（円）" type="range" min="100" max="400" step="50" value="100"></label>
 <small>商品A・商品Bは1個100円で固定</small>
 <table><thead><tr><th>修正数（A・B・C）</th><th>総費用</th></tr></thead>
 <tbody><tr><td>10・10・10 個</td><td></td></tr><tr><td>0・0・30 個</td><td></td></tr></tbody></table>
 <div role="status"></div></div>`
}
export function mountCosts(box) {
  const price = box.querySelector('input')
  const money = (n) => n.toLocaleString('ja-JP') + ' 円'
  function update() {
    const unit = +price.value
    box.querySelector('output').textContent = money(unit)
    const [even, one] = box.querySelectorAll('tbody td:last-child')
    even.textContent = money(2000 + 10 * unit)
    one.textContent = money(30 * unit)
    box.querySelector('[role]').textContent =
      unit === 100
        ? '単価が同じなので、どちらも30個分の費用です。'
        : '商品Cに集中すると、追加の20個分で ' + money(20 * (unit - 100)) + ' 高くなります。'
  }
  price.oninput = update
  update()
}
