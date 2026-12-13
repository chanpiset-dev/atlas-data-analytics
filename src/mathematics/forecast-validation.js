import { sum } from './metrics.js'
import { discreteDistribution } from './probability.js'

function positiveInteger(n) {
  return Number.isInteger(n) && n > 0
}

export function seasonalNaive(history, horizon, period = 1) {
  if (!positiveInteger(horizon) || !positiveInteger(period))
    throw new RangeError('予測期間と季節周期は正の整数が必要です')
  if (history.length < period) return null
  return history[history.length - period + ((horizon - 1) % period)]
}

export function timeSplit(series, origin) {
  if (!positiveInteger(origin) || origin >= series.length)
    throw new RangeError('訓練と評価に少なくとも1件ずつ必要です')
  return { train: series.slice(0, origin), test: series.slice(origin) }
}

export function availableAt(features, origin) {
  return features.filter(({ availableOn }) => availableOn <= origin)
}

export function forecastAt(series, origin, horizon, period = 1) {
  const { train, test } = timeSplit(series, origin)
  const prediction = seasonalNaive(train, horizon, period)
  if (horizon > test.length) throw new RangeError('評価用の実績が範囲外です')
  const actual = test[horizon - 1]
  return {
    origin,
    target: origin + horizon,
    actual,
    prediction,
    error: prediction === null ? null : actual - prediction,
  }
}

export function rollingOrigins(series, origins, horizon, period = 1) {
  const rows = origins.map((origin) => forecastAt(series, origin, horizon, period))
  const mae =
    rows.length && rows.every(({ error }) => error !== null)
      ? sum(rows.map(({ error }) => Math.abs(error))) / rows.length
      : null
  return { rows, mae }
}

export function mase(train, errors, period = 1) {
  if (!positiveInteger(period)) throw new RangeError('季節周期は正の整数が必要です')
  if (!errors.length || errors.some((e) => !Number.isFinite(e)))
    return { value: null, reason: '評価対象の誤差がそろっていません。' }
  const mae = sum(errors.map(Math.abs)) / errors.length
  if (train.length <= period)
    return { mae, value: null, reason: '訓練内の基準誤差を計算する履歴が足りません。' }
  const differences = train.slice(period).map((y, i) => Math.abs(y - train[i]))
  const scale = sum(differences) / differences.length
  return {
    mae,
    scale,
    differences,
    value: scale ? mae / scale : null,
    reason: scale ? '' : '訓練内の基準誤差が0なので定義できません。',
  }
}

export function forecastQuantile(values, weights, percentile) {
  if (!Number.isInteger(percentile) || percentile <= 0 || percentile >= 100)
    throw new RangeError('実験の分位水準は1〜99%の整数が必要です')
  const distribution = discreteDistribution(values, weights)
  if (!distribution) return null
  const total = sum(distribution.map(({ mass }) => mass))
  let cumulative = 0
  const rows = distribution.map((entry) => {
    cumulative += entry.mass
    return { ...entry, cumulative, reached: cumulative * 100 >= percentile * total }
  })
  return { rows, total, value: rows.find(({ reached }) => reached).x }
}

export function pinballLoss(error, tau) {
  if (!(tau > 0 && tau < 1)) throw new RangeError('分位水準は0と1の間が必要です')
  return error >= 0 ? tau * error : (1 - tau) * -error
}

export function intervalEvaluation(rows, alpha) {
  if (!(alpha > 0 && alpha < 1)) throw new RangeError('区間外確率は0と1の間が必要です')
  if (!rows.length || rows.some(({ lower, upper }) => lower > upper)) return null
  const scored = rows.map(({ actual, lower, upper }) => {
    const width = upper - lower
    const outside = Math.max(lower - actual, actual - upper, 0)
    const penalty = (2 * outside) / alpha
    return { actual, lower, upper, width, inside: outside === 0, penalty, score: width + penalty }
  })
  return {
    scored,
    countCovered: scored.filter(({ inside }) => inside).length,
    meanScore: sum(scored.map(({ score }) => score)) / scored.length,
  }
}
