import { layout } from '../atlas/layout.js'
import { shares } from '../mathematics/metrics.js'
import { labels } from '../experiments/scenarios.js'
import { display, fmt, signed, reason } from '../core/format.js'
export function extent(m, k) {
  if (k === 'error') return Math.max(...m.y, ...m.f)
  if (k.endsWith('ape'))
    return Math.max(...['mape', 'wape'].flatMap((key) => shares(m, key).map((r) => r.part ?? 0)))
  return Math.max(...m.abs)
}
function chart(k, m, ref = null, floor = 0) {
  const actualMax = extent(m, k)
  const limit = Math.max(1, floor, actualMax, ref ? extent(ref, k) : 0)
  const pct = (v) => (100 * v) / limit
  if (k.endsWith('ape')) {
    const part = (value, key) =>
      value === null ? '—' : `${fmt(value)}<i class="bar ${key}" style="width:${pct(value)}%"></i>`
    const other = k === 'mape' ? 'wape' : 'mape'
    const table = (data, both) => {
      const mp = shares(data, 'mape'),
        wp = shares(data, 'wape')
      const headers = both ? '<th>MAPE</th><th>WAPE</th>' : '<th>寄与 (pt)</th>'
      const weight = !both && k === 'mape' ? '重み' : '実績構成比'
      const rows = labels
        .map((name, i) => {
          const rate = mp[i].rate
          const ratio = weight === '重み' ? '1/3' : data.total ? data.y[i] + '/' + data.total : '—'
          const parts = both
            ? `<td>${part(mp[i].part, 'mape')}</td><td>${part(wp[i].part, 'wape')}</td>`
            : `<td>${part((k === 'mape' ? mp : wp)[i].part, k)}</td>`
          const zero =
            rate === null
              ? `<tr class="zero-note"><td colspan="${both ? 5 : 4}"><details data-zero="${i}"><summary>商品${name}の実績は0個。${data.total ? 'WAPEへの寄与 ' + fmt(wp[i].part) + ' pt の求め方' : 'どちらも未定義の理由'}</summary>${data.total ? '商品の率は未定義。絶対誤差を総実績で割ります。' + data.abs[i] + ' ÷ ' + data.total + ' × 100 ' + (wp[i].part === +fmt(wp[i].part) ? '＝' : '≈') + ' ' + fmt(wp[i].part) + ' pt。' : 'MAPEは商品ごとに、WAPEは合計で分母が0になります。'}</details></td></tr>`
              : ''
          return `<tr data-item="${i}"><td><button>${name}</button></td><td>${rate === null ? '—' : fmt(rate)}</td><td>${ratio}</td>${parts}</tr>${zero}`
        })
        .join('')
      return `<table class="rates"><thead><tr><th>商品</th><th>率 (%)</th><th>${weight}</th>${headers}</tr></thead><tbody>${rows}</tbody></table>`
    }
    const totals = ['mape', 'wape']
      .map((key) => {
        const delta =
          ref && ref[key] !== null && m[key] !== null
            ? `<small>${signed(m[key] - ref[key])} pt</small>`
            : ''
        return `<span>${key.toUpperCase()} <b>${display(m, key)}</b> ${delta}</span>`
      })
      .join('')
    const prev = ref
      ? `<details class="prior"><summary>変更前の内訳</summary><small>MAPE ${display(ref, 'mape')} ／ WAPE ${display(ref, 'wape')}</small>${table(ref, true)}</details>`
      : ''
    return `<details class="rate-compare"><summary>${other.toUpperCase()} と比較</summary>
    <div class="totals">${totals}</div>
    <small>商品別の寄与（pt）　MAPEは均等に1/3ずつ</small>
    ${table(m, true)}${reason(m, other) ? '<small>' + reason(m, other) + '</small>' : ''}
    </details><div class="single">${table(m, false)}</div><small>率は絶対誤差率。棒の上限 ${fmt(limit)} pt。</small>${prev}`
  }
  const caption = {
    error: '販売数（個）　灰は実績、色は予測',
    me: '誤差（個）　左は過大、右は過小',
    mae: '絶対誤差（個）　破線は平均',
    rmse: '辺は絶対誤差（個）、面積はその二乗（個²）',
  }[k]
  function mark(data, i) {
    const n = data.e[i],
      w = pct(Math.abs(n))
    if (k === 'error')
      return `<i class="actual" style="width:${pct(data.y[i])}%"></i><i style="width:${pct(data.f[i])}%"></i>`
    if (k === 'me')
      return `<i style="width:${w / 2}%;margin-left:${n < 0 ? 50 - w / 2 : 50}%;background:${n < 0 ? '#ffac91' : 'var(--c)'}"></i>`
    if (k === 'mae') return `<i style="width:${w}%"></i><b style="left:${pct(data.mae)}%"></b>`
    return `<i style="width:${w}%;height:${w}%"></i>`
  }
  const rows = labels
    .map((l, i) => {
      const val = {
        error: m.y[i] + ' − ' + m.f[i] + ' = ' + signed(m.e[i]),
        me: signed(m.e[i]),
        mae: m.abs[i],
        rmse: m.abs[i] + '² = ' + m.sq[i],
      }[k]
      const old = ref ? '<span class="meter old">' + mark(ref, i) + '</span>' : ''
      return `<button data-item="${i}" class="mark"><span>商品${l}</span><span class="pair">${old}<span class="meter">${mark(m, i)}</span></span><span>${val}</span></button>`
    })
    .join('')
  const scale =
    k === 'rmse'
      ? '最大の辺 ' + actualMax + ' 個 · 枠 ' + fmt(limit)
      : k === 'me'
        ? '左右の端 ±' + fmt(limit)
        : '右端 ' + fmt(limit)
  return (
    '<figcaption>' +
    caption +
    '</figcaption><div class="plot ' +
    k +
    '">' +
    rows +
    '</div><small>' +
    scale +
    ' 個' +
    (ref ? (k === 'rmse' ? '　白枠は変更前' : '　薄い棒は変更前') : '') +
    '</small>'
  )
}
function comparison(m) {
  return (
    [
      ['個数（個）', ['me', 'mae', 'rmse']],
      ['割合（%）', ['mape', 'wape']],
    ]
      .map(([unit, ids]) => {
        const max = Math.max(1, ...ids.map((k) => Math.abs(m[k] ?? 0)))
        return (
          '<p>' +
          unit +
          '　<small>中央が 0、左右の端は ±' +
          fmt(max) +
          '</small></p>' +
          ids
            .map((k) => {
              const v = m[k],
                w = (50 * Math.abs(v ?? 0)) / max
              return `<a href="#${k}" class="comp"><b>${k.toUpperCase()}</b><span class="meter"><i style="margin-left:${v < 0 ? 50 - w : 50}%;width:${w}%;background:${layout[k].color}"></i></span><span>${display(m, k)}</span></a>`
            })
            .join('')
        )
      })
      .join('') +
    '<small>商品別の誤差は入力表に表示。各図の目盛りはデータに応じて変わります。</small>'
  )
}

export { chart, comparison }
