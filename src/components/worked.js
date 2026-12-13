import { aligned, typeset, tex, eq, prose, sub } from './formula.js'
import { byId } from '../core/registry.js'
import { symbols } from './lesson.js'
import { labels } from '../experiments/scenarios.js'
import { sum, sumRates } from '../mathematics/metrics.js'
import { fmt, display, reason } from '../core/format.js'
const par = (x) => (x < 0 ? '(' + x + ')' : String(x))
const ratio = (a, b) => tex`\frac{${a}}{${b}}`
export function lesson(m, k) {
  const fail = reason(m, k)
  const split = Math.max(...m.y, ...m.f) >= 1000
  const two = !['me', 'error'].includes(k)
  const steps =
    '<div class="calculations ' +
    (two ? 'double ' : '') +
    (split ? 'stacked' : '') +
    '">' +
    labels
      .map((l, i) => {
        const v = m.e[i],
          y = m.y[i],
          a = m.abs[i]
        const transform =
          k === 'rmse'
            ? [par(v) + '^2', String(m.sq[i])]
            : k === 'mape'
              ? y
                ? [ratio('|' + v + '|', y), ratio(a, y)]
                : null
              : ['|' + v + '|', String(a)]
        const cells = ([lhs, rhs]) =>
          `<span class="lhs">${typeset(lhs)}</span><span class="equals">${typeset('=')}</span><span>${typeset(rhs)}</span>`
        return `<button class="calc" data-item="${i}"><b>${l}</b>${cells([y + '-' + m.f[i], String(v)])}${!two ? '' : transform ? cells(transform) : '<span class="undef">実績0・率なし</span>'}</button>`
      })
      .join('') +
    '</div>'
  const { operation, aggregate, interpret } = byId.get(k).worked
  const start =
    '<details><summary>一般式を確認</summary>' +
    symbols(k) +
    (k === 'error' ? '' : eq(byId.get(k).definition.formula)) +
    '</details>' +
    prose('同じ週の3商品。各行は下の図と連動します。') +
    sub('1　' + operation) +
    steps
  if (k === 'error') return start + prose(byId.get(k).definition.reading)
  if (fail) return start + prose(fail)
  const den = m.y.join('+'),
    abs = m.abs.join('+'),
    nums = m.e.map(par).join('+')
  const root = (s) => tex`\sqrt{${s}}`
  const prod = tex`100\times`
  let exact = m[k] === +fmt(m[k]) ? '=' : tex`\approx`
  if (k === 'mape') {
    const [num, den] = sumRates(m)
    const [whole, fraction = ''] = fmt(m[k]).split('.')
    exact =
      BigInt(whole + fraction) * 3n * BigInt(den) ===
      100n * BigInt(num) * 10n ** BigInt(fraction.length)
        ? '='
        : tex`\approx`
  }
  const raw = {
    me: [ratio(nums, 3), ratio(sum(m.e), 3)],
    mae: [ratio(m.e.map((v) => '|' + v + '|').join('+'), 3), ratio(abs, 3), ratio(sum(m.abs), 3)],
    rmse: [
      root(ratio(m.e.map((v) => par(v) + '^2').join('+'), 3)),
      root(ratio(m.sq.join('+'), 3)),
      root(ratio(sum(m.sq), 3)),
    ],
    mape: [tex`\frac{100}{3}\left(${m.abs.map((v, i) => ratio(v, m.y[i])).join('+')}\right)`],
    wape: [prod + ratio(abs, den), prod + ratio(sum(m.abs), m.total)],
  }[k]
  // Long sums of eight-digit squares are already shown item by item.
  if (k === 'rmse' && m.sq.join('+').length > 22) raw.splice(1, 1)
  if (k === 'rmse' && split && raw.length > 1) raw.shift()
  if (k === 'mae' && split) raw.shift()
  if (k === 'mape') {
    raw.push(tex`\frac{100}{3}\times${ratio(...sumRates(m))}`)
  }
  return (
    start +
    (k === 'wape' && m.y[0] === 0
      ? sub('商品Aの寄与（ポイント）') +
        eq(
          prod +
            ratio(m.abs[0], m.total) +
            (m.contributions[0] === +fmt(m.contributions[0]) ? '=' : tex`\approx`) +
            fmt(m.contributions[0]),
        )
      : '') +
    sub('2　' + aggregate) +
    '<div class="calculation-chain' +
    (Math.max(...m.y, ...m.f) >= 100 ? ' large-values' : '') +
    '">' +
    aligned(tex`\mathrm{${k.toUpperCase()}}` + (k.endsWith('ape') ? tex`_{\%}` : ''), [
      ...raw.map((v) => '=' + v),
      exact + fmt(m[k]),
    ]) +
    '</div>' +
    sub('3　結果の解釈') +
    prose(k.toUpperCase() + ' は ' + display(m, k) + '。' + interpret({ m, sum, display })) +
    '<small>途中では丸めず、表示時に丸めます。</small>'
  )
}
