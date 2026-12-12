export const labels = ['A', 'B', 'C']
export const examples = {
  相殺: [
    [10, 40, 100],
    [20, 30, 100],
  ],
  大外れ: [
    [10, 40, 100],
    [50, 30, 100],
  ],
  実績ゼロ: [
    [0, 40, 100],
    [20, 30, 100],
  ],
  全てゼロ実績: [
    [0, 0, 0],
    [10, 0, 0],
  ],
  完全予測: [
    [10, 40, 100],
    [10, 40, 100],
  ],
  同じ大きさの誤差: [
    [10, 40, 100],
    [20, 30, 90],
  ],
  小さい実績: [
    [1, 40, 100],
    [11, 30, 100],
  ],
  予測不足: [
    [10, 40, 100],
    [0, 30, 100],
  ],
}
// Redistribute a total absolute error of 30 without changing actual sales.
export function allocation(t) {
  return [
    [40, 40, 40],
    [30 + t, 30 + t, 30 - 2 * t],
  ]
}
examples['誤差を配分'] = allocation(0)
examples['同じ実績'] = [
  [40, 40, 40],
  [20, 30, 40],
]
export function transformValues(values, op) {
  const next = values.map((value) => (op === 'ten' ? 10 * value : value + 10))
  return next.some((value) => value > 9999) ? null : next
}
// Keep the 2.7 proof-action fallback separate from validation. See phase-2.8 P0.
export function needsSample(m, id) {
  return !m || m[id] === null || Math.max(...m.y, ...m.f) > 999
}
