import { tex, eq, prose, sub } from './formula.js'
import { byId } from '../core/registry.js'
import { symbols } from './lesson.js'
import { labels } from '../experiments/scenarios.js'
import { sum, sumRates } from '../mathematics/metrics.js'
import { fmt, display, reason } from '../core/format.js'
const par = (x) => (x < 0 ? '(' + x + ')' : String(x))
const ratio = (a, b) => tex`\frac{${a}}{${b}}`
export function lesson(m, k) {
  const fail = reason(m, k)
  const steps = labels
    .map((l, i) => {
      const v = m.e[i],
        a = m.abs[i],
        y = m.y[i]
      const transform = {
        error: '',
        me: '',
        mae: tex`\quad|${v}|=${a}`,
        rmse: tex`\quad${par(v)}^2=${m.sq[i]}`,
        mape: y ? tex`\quad\frac{|${v}|}{${y}}=${ratio(a, y)}` : '',
        wape: tex`\quad|${v}|=${a}`,
      }[k]
      return (
        '<button class="calc" data-item="' +
        i +
        '"><b>' +
        l +
        '</b>' +
        (transform && Math.max(y, m.f[i]) >= 1000
          ? '<span class="long-calc">' +
            eq(y + '-' + m.f[i] + '=' + v) +
            eq(transform.replace('\\quad', '')) +
            '</span>'
          : eq(y + '-' + m.f[i] + '=' + v + transform)) +
        '</button>'
      )
    })
    .join('')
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
  if (k === 'mape') {
    raw.push(tex`\frac{100}{3}\times${ratio(...sumRates(m))}`)
  }
  return (
    start +
    sub('2　' + aggregate) +
    raw.map((v, i) => eq((i ? '=' : '') + v)).join('') +
    eq(exact + fmt(m[k])) +
    sub('3　結果の解釈') +
    prose(k.toUpperCase() + ' は ' + display(m, k) + '。' + interpret({ m, sum, display })) +
    '<small>途中では丸めず、表示時に丸めます。</small>'
  )
}
