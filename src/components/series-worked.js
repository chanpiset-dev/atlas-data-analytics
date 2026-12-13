import { fmt } from '../core/format.js'
import { prose, aligned, eq, sub, tex } from './formula.js'
import { rowName } from '../experiments/series.js'
const atom = (x) => (x < 0 ? `(${x})` : String(x))
const final = (x) => (Number(fmt(x)) === x ? '=' : tex`\approx `) + fmt(x)
export function workedSeries(s, m, k) {
  const { n, lo, hi, total, mean } = m
  const answer = fmt(m[k]) + s.unit + (k === 'variance' ? '²' : '')
  if (k === 'median') {
    const odd = n % 2
    return (
      sub('1　小さい順に並べる') +
      `<div class="ordered">${m.order.map(({ x, i }) => `<button data-row="${i}" class="${i === lo.i || i === hi.i ? 'central' : ''}">${rowName(s, i)}　${x}</button>`).join('')}</div>` +
      sub('2　' + (odd ? '中央の1件を読む' : '中央2件を平均する')) +
      (odd
        ? prose(`${(n + 1) / 2}番目の${rowName(s, lo.i)}が中央。`)
        : prose(tex`中央値を @m@ と書く。`) +
          aligned('m', [tex`= \frac{${lo.x}+${atom(hi.x)}}{2}`, `=${m.median}`])) +
      prose(`中央値は${answer}。`)
    )
  }
  const average = Number.isInteger(mean) ? String(mean) : tex`\frac{${total}}{${n}}`
  let html =
    sub('1　合計を件数で割る') +
    prose(tex`算術平均を @\bar x@ と書く。`) +
    `<div class="sum-line">${s.values.map((v, i) => `<button data-row="${i}" aria-label="${rowName(s, i)} ${v}">${atom(v)}</button>`).join(' + ')} = ${total} ${s.unit}</div>` +
    aligned(tex`\bar x`, [tex`=\frac{${total}}{${n}}`, final(mean)])
  if (k === 'mean') return html + prose('均等にならすと1件あたり' + answer + '。')
  const num = m.deviations.map((_, i) => (n * s.values[i] - total) ** 2)
  const sum = num.reduce((a, b) => a + b, 0)
  const exact = (a, b) => (a % b === 0 ? String(a / b) : tex`\frac{${a}}{${b}}`)
  html +=
    sub('2　平均との差を二乗する') +
    prose(tex`計算には丸める前の値を使う。`) +
    s.values
      .map(
        (v, i) =>
          `<button class="term" data-row="${i}"><small>${rowName(s, i)}</small>${eq(tex`\left(${v}-${total < 0 ? '(' + average + ')' : average}\right)^2=${exact(num[i], n * n)}`)}</button>`,
      )
      .join('') +
    sub('3　二乗した値の平均を取る') +
    prose(tex`二乗和は @${exact(sum, n * n)}@。件数を @n@、分散を @V_n@ と書く。`) +
    aligned('V_n', [tex`=${exact(sum, n * n)}\div ${n}`, final(sum / n ** 3)]) +
    prose('分散は' + answer + '。')
  return html
}
