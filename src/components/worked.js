import { tex, eq, prose, sub } from './formula.js'
import { byId } from '../core/registry.js'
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
        eq(y + '-' + m.f[i] + '=' + v + transform) +
        '</button>'
      )
    })
    .join('')
  const { operation, aggregate, interpret } = byId.get(k).worked
  const start = prose('同じ週の3商品。各行は下の図と連動します。') + sub('1　' + operation) + steps
  if (k === 'error') return start + prose(byId.get(k).definition.reading)
  if (fail) return start + prose(fail)
  const den = m.y.join('+'),
    abs = m.abs.join('+'),
    nums = m.e.map(par).join('+')
  const root = (s) => tex`\sqrt{${s}}`
  const prod = tex`100\times`
  const exact = m[k] === +fmt(m[k]) ? '=' : tex`\approx`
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
