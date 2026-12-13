export const repetitions = 4096
export const maxSize = 128

const finite = {
  binary: { values: [0, 1], weights: [4, 1] },
  custom: { values: [-1, 0, 4], weights: [2, 5, 1] },
}
export const customDistribution = finite.custom

export function population(kind, custom) {
  if (kind === 'uniform') return { mean: 0.5, sd: Math.sqrt(1 / 12), draw: (u) => u }
  if (kind === 'exponential') return { mean: 1, sd: 1, draw: (u) => -Math.log1p(-u) }
  const { values, weights } = kind === 'custom' ? custom : finite.binary
  const total = weights.reduce((a, w) => a + w, 0)
  if (!total) return null
  let mass = 0
  const points = [...new Set(values)].sort((a, b) => a - b)
    .map((x) => [x, values.reduce((sum, v, i) => sum + (v === x ? weights[i] : 0), 0) / total])
    .filter(([, p]) => p > 0)
  const mean = points.reduce((a, [x, p]) => a + x * p, 0)
  const sd = Math.sqrt(points.reduce((a, [x, p]) => a + (x - mean) ** 2 * p, 0))
  const cdf = points.map(([, p]) => (mass += p))
  return { mean, sd, points, draw: (u) => points[cdf.findIndex((p, i) => u < p || i === points.length - 1)][0] }
}

export function simulateMeans(model, count = repetitions, limit = maxSize) {
  let seed = 736389
  const means = Array.from({ length: limit }, () => new Float64Array(count))
  const sums = new Float64Array(count)
  for (let i = 0; i < limit; i++) {
    const scale = model.sd * Math.sqrt(i + 1)
    for (let j = 0; j < count; j++) {
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      sums[j] += model.draw(((seed >>> 0) + 0.5) / 4294967296)
      means[i][j] = (sums[j] - (i + 1) * model.mean) / scale
    }
  }
  return means
}
