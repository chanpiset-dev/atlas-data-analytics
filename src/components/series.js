import { byId } from '../core/registry.js'
import { describe } from '../mathematics/descriptive.js'
import { sample, sets, allocate, rowName } from '../experiments/series.js'
import { seriesPlot } from '../visualizations/series.js'
import { workedSeries } from './series-worked.js'
import { fmt } from '../core/format.js'
import { hasIntroPreview } from './intro-prototype.js'

export function mountSeries() {
  const root = document.querySelector('#series'),
    worked = document.querySelector('#worked')
  const find = (q) => root.querySelector(q)
  let s, k, tab, initial
  const saved = new Map()
  function highlight(i) {
    for (const el of document.querySelectorAll('#series [data-row],#worked [data-row]'))
      el.classList.toggle('lit', el.dataset.row === String(i))
  }
  function render() {
    const note = document.querySelector('#desc')
    const split = s.level !== null
    const normal = (k === 'variance' && split) || (k !== 'variance' && s.key === 'sales')
    note.textContent = normal
      ? byId.get(k).motive
      : k === 'mean'
        ? '値を一つ動かし、平均と中央値の動きを比べましょう。'
        : k === 'median'
          ? hasIntroPreview(k) && s.key === 'days'
            ? '最後の納品日数を25日から55日に延ばし、中央値が変わるか見ます。'
            : '値を動かして、中央に来る値を確かめましょう。'
          : '値を一つ動かして、平均からの距離とその二乗を比べましょう。'
    const valid = s.values.every(Number.isInteger)
    const m = valid ? describe(s.values) : null
    const trial = find('.median-trial')
    trial.hidden = !(valid && k === 'median' && s.key === 'even')
    if (!trial.hidden) {
      const control = trial.querySelector('input')
      control.min = Math.min(0, ...s.values)
      control.max = Math.max(100, ...s.values)
      control.oninput = () => {
        const q = +control.value
        const loss = s.values.reduce((total, v) => total + Math.abs(v - q), 0)
        const inRange = q >= m.lo.x && q <= m.hi.x
        trial.querySelector('output').textContent = q + '個'
        trial.querySelector('p').textContent =
          `絶対誤差の合計 ${loss}個。${inRange ? '最小です。' : '最小値より大きいです。'}${m.lo.x === m.hi.x ? m.lo.x + '個だけが最適。' : m.lo.x + '〜' + m.hi.x + '個で最小になります。'}`
      }
      control.oninput()
    }
    const shift = find('.add-ten')
    shift.hidden = k !== 'variance'
    shift.disabled = !valid || s.values.some((v) => v > 9989)
    shift.textContent = '全てに10' + s.unit + '足す'
    find('.readout').textContent = valid
      ? fmt(m[k]) + ' ' + s.unit + (k === 'variance' ? '²' : '')
      : '—'
    find('figure').hidden = find('.tune').hidden = !valid
    find('.interpret').textContent = ''
    if (!valid) {
      find('.interpret').textContent =
        `${s.unit === '日' || (s.field && s.field !== 'e') ? 0 : '−9999'}〜9999の整数を入力してください。`
      if (tab === 'worked') worked.textContent = '入力を確認してください。'
      return
    }
    s.min = Math.min(s.min, ...s.values)
    s.max = Math.max(s.max, ...s.values)
    find('figure').innerHTML = seriesPlot(s, m, k)
    const control = find('.tune input')
    const i = s.values.length - 1
    find('.tune span').textContent = split ? '集中度' : rowName(s, i)
    control.min = split ? 0 : s.min
    control.max = split ? 10 : s.max
    control.value = split ? s.level : s.values[i]
    find('.tune output').textContent = split ? s.level + ' / 10' : s.values[i] + s.unit
    const outcome =
      k === 'mean'
        ? `合計 ${m.total}${s.unit} ÷ ${m.n}件。`
        : k === 'median'
          ? m.lo === m.hi
            ? `中央は${rowName(s, m.lo.i)}（${m.lo.x}${s.unit}）。`
            : `中央の${m.lo.x}と${m.hi.x}を平均します。`
          : !m.variance
            ? '全ての値が平均と一致しています。'
            : split
              ? '平均は10個のまま。集中度を下げると分散は小さくなります。'
              : '平均との差が大きい値ほど、二乗したときに強く影響します。'
    find('.interpret').textContent =
      outcome + (k !== 'variance' && m.mean === m.median ? ' 平均と中央値が重なっています。' : '')
    if (tab === 'worked') {
      worked.innerHTML = workedSeries(s, m, k)
      worked.querySelectorAll('[data-row]').forEach(
        (node) =>
          (node.onclick = () => {
            s.selected = +node.dataset.row
            highlight(s.selected)
          }),
      )
    }
    highlight(s.selected)
  }
  function mount() {
    const guided = k === 'median' && hasIntroPreview(k) && tab === 'lab'
    root.innerHTML = `<div class="box">
 <small>${s.name}${s.key === 'copy' ? 'のコピー' : '（例）'} · ${s.unit}</small>
 <div class="row"><b>${{ mean: '算術平均', median: '中央値', variance: '分散' }[k]}</b><strong class="readout" role="status"></strong></div>
 <figure></figure>
 <label class="tune"><span></span><input type="range"><output></output></label>
 ${guided ? '<details><summary>ほかの値や例を編集</summary>' : ''}
 <div class="series-fields">${s.values.map((v, i) => `<label data-row="${i}">${rowName(s, i)}<input type="number" required min="${s.unit === '日' || (s.field && s.field !== 'e') ? 0 : -9999}" max="9999" value="${v ?? ''}"></label>`).join('')}</div>
 <div class="presets"><select aria-label="データの例">${s.key === 'copy' ? '<option value="copy">予測評価から</option>' : ''}${Object.entries(
   sets,
 )
   .map(([id, d]) => `<option value="${id}">${d.name}</option>`)
   .join('')}</select>
 <button class="reset">↺ 初期値</button></div>
 ${guided ? '</details>' : ''}
 <p class="interpret" role="status"></p>
 <div class="median-trial" hidden><label>共通予測<input type="range" value="50"><output></output></label><p role="status"></p></div>
 <button class="action add-ten" hidden></button>
 <button class="action" data-go="${tab === 'lab' ? 'worked' : 'lab'}">${tab === 'lab' ? (guided ? '別の具体例で計算する' : '今の値で計算する') : '実験に戻る'} →</button></div>`
    const fields = [...root.querySelectorAll('.series-fields input')]
    const select = find('select')
    select.value = s.key
    select.onchange = () => start(sample(select.value))
    find('.reset').onclick = () => start(structuredClone(initial))
    find('.add-ten').onclick = () => {
      const prev = describe(s.values)
      s.values = s.values.map((v) => v + 10)
      s.level = null
      fields.forEach((el, i) => (el.value = s.values[i]))
      render()
      find('.interpret').textContent =
        `平均 ${fmt(prev.mean)} → ${fmt(prev.mean + 10)}${s.unit}。偏差は変わらず、分散は${fmt(prev.variance)}${s.unit}²のまま。`
    }
    fields.forEach((el, i) => {
      el.onfocus = () => {
        s.selected = i
        highlight(i)
      }
      el.oninput = () => {
        s.values[i] = el.validity.valid ? el.valueAsNumber : null
        s.level = null
        render()
      }
    })
    find('.tune input').oninput = (e) => {
      const v = +e.target.value
      if (s.level !== null) {
        s.level = v
        s.values = allocate(v)
      } else s.values[s.values.length - 1] = v
      fields.forEach((el, i) => (el.value = s.values[i]))
      render()
    }
    find('figure').onclick = (e) => {
      const row = e.target.closest('[data-row]')
      if (!row) return
      if (guided) find('details').open = true
      fields[row.dataset.row].focus({ preventScroll: true })
    }
    render()
  }
  function start(source) {
    initial = structuredClone(source)
    s = {
      ...source,
      min:
        source.field === 'e' || source.key === 'signed'
          ? -Math.max(10, ...source.values.map(Math.abs))
          : 0,
      max:
        source.unit === '日'
          ? 60
          : source.level !== null
            ? 30
            : source.key === 'sales'
              ? 160
              : Math.max(10, ...source.values),
    }
    mount()
  }
  return {
    show(id, section, source, enter) {
      if (enter) {
        if (s) saved.set(k, structuredClone({ s, initial }))
        if (!source && (!enter.share || !s)) ({ s, initial } = saved.get(id) || {})
      }
      k = id
      tab = section
      root.hidden = !['lab', 'worked'].includes(tab)
      if (source) start(source)
      else if (!s) {
        const preset = hasIntroPreview(k) && k === 'median' ? 'days' : k === 'variance' ? 'spread' : 'sales'
        start(sample(preset))
      }
      else if (!root.hidden) mount()
    },
    example(key) {
      start(sample(key))
    },
    snapshot() {
      return structuredClone({ s, initial })
    },
    restore(snapshot) {
      s = snapshot.s
      initial = snapshot.initial
    },
  }
}
