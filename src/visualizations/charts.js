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
    const render = (data, key) =>
      shares(data, key)
        .map(({ rate, weight, part }, i) => {
          const weightText =
            weight === null ? '—' : key === 'mape' ? '1/3' : data.y[i] + '/' + data.total
          return `<tr data-item="${i}"><td><button>${labels[i]}</button></td><td>${rate === null ? '—' : fmt(rate)}</td><td>${weightText}</td><td>${part === null ? '—' : fmt(part) + '<i class="bar" style="width:' + pct(part) + '%"></i>'}</td></tr>`
        })
        .join('')
    const table = (data, key, show = true) =>
      `<table class="rates">${show ? '<caption>' + key.toUpperCase() + '　' + display(data, key) + '</caption>' : ''}<thead><tr><th>商品<th>率 (%)<th>${key === 'wape' ? '実績構成比' : '重み'}<th>寄与 (pt)</tr></thead><tbody>${render(data, key)}</tbody></table>`
    const alt = k === 'mape' ? 'wape' : 'mape'
    return (
      table(m, k, false) +
      (ref ? '<small>変更前の寄与（同じ目盛り）</small>' + table(ref, k) : '') +
      '<details><summary>' +
      alt.toUpperCase() +
      ' と比較</summary>' +
      table(m, alt) +
      (ref ? '<small>変更前の寄与（同じ目盛り）</small>' + table(ref, alt) : '') +
      '<small>' +
      reason(m, alt) +
      '</small></details>' +
      '<small>率は絶対誤差率。寄与は丸める前に合計。棒の上限 ' +
      fmt(limit) +
      ' pt。</small>' +
      (m.y.includes(0)
        ? '<p>— は定義不可。' +
          (m.total
            ? m.y
                .map((y, i) =>
                  y
                    ? ''
                    : labels[i] +
                      ' のWAPEへの寄与は ' +
                      m.abs[i] +
                      ' ÷ ' +
                      m.total +
                      ' × 100 で ' +
                      fmt(m.contributions[i]) +
                      ' pt。',
                )
                .join('') + '実績0では率と重みの積は使えません。'
            : '総実績が0のため、両指標とも計算できません。') +
          '</p>'
        : '')
    )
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
      return `<button data-item="${i}" class="mark"><span>${l}</span><span class="pair">${old}<span class="meter">${mark(m, i)}</span></span><span>${val}</span></button>`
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
