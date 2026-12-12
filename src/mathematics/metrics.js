export const sum = (a) => a.reduce((s, v) => s + v, 0)
export function metrics(y, f) {
  if (
    [y, f].some((a) => a.length !== 3 || a.some((x) => !Number.isInteger(x) || x < 0 || x > 9999))
  )
    throw RangeError('0〜9999 の整数を3商品分入力')
  const e = y.map((v, i) => v - f[i]),
    abs = e.map(Math.abs),
    sq = e.map((v) => v * v)
  const total = sum(y),
    rates = abs.map((v, i) => (y[i] ? (100 * v) / y[i] : null))
  const contributions = abs.map((v) => (total ? (100 * v) / total : null))
  return {
    y,
    f,
    e,
    abs,
    sq,
    total,
    rates,
    contributions,
    error: e[0],
    me: sum(e) / 3,
    mae: sum(abs) / 3,
    rmse: Math.sqrt(sum(sq) / 3),
    mape: rates.includes(null) ? null : sum(rates) / 3,
    wape: total ? (100 * sum(abs)) / total : null,
  }
}
export function shares(m, k) {
  const map = k === 'mape'
  return m.y.map((_, i) => ({
    rate: m.rates[i],
    weight: map ? 1 / 3 : m.total ? m.y[i] / m.total : null,
    part: map ? (m.mape === null ? null : m.rates[i] / 3) : m.contributions[i],
  }))
}
// Exact sum of the three ratios, before conversion to a percentage.
export function sumRates(m) {
  const [x, y, z] = m.y,
    [a, b, c] = m.abs
  const u = a * y * z + b * x * z + c * x * y,
    d = x * y * z
  function gcd(a, b) {
    return b ? gcd(b, a % b) : a
  }
  const g = gcd(u, d)
  return [u / g, d / g]
}
// Population variance over exactly the items in this evaluation.
export function variance(values) {
  const mean = sum(values) / values.length
  return sum(values.map((v) => (v - mean) ** 2)) / values.length
}
export function comparePair(actual, forecast) {
  const abs = actual.map((v, i) => Math.abs(v - forecast[i]))
  return {
    abs,
    mape: sum(abs.map((v, i) => (100 * v) / actual[i])) / actual.length,
    wape: (100 * sum(abs)) / sum(actual),
  }
}
