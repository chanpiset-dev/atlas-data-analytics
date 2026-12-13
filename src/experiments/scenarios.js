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
export function signedTrial(reverse = false) {
  return [
    [40, 40, 40],
    [reverse ? 50 : 30, 30, 30],
  ]
}
export const commonPrediction = (q) => [
  [10, 40, 100],
  [q, q, q],
]
Object.assign(examples, {
  問題の差: [
    [8, 40, 100],
    [12, 40, 100],
  ],
  問題の絶対誤差: [
    [10, 40, 100],
    [14, 36, 100],
  ],
  問題の総実績: [
    [0, 10, 20],
    [0, 10, 20],
  ],
  符号を反転: signedTrial(),
  共通予測: commonPrediction(40),
  符号の境界: [
    [10, 40, 100],
    [8, 40, 100],
  ],
  販売と需要: [
    [80, 40, 100],
    [100, 40, 100],
  ],
  二乗の比較: [
    [40, 40, 40],
    [30, 20, 40],
  ],
  ともにゼロ: [
    [0, 40, 100],
    [0, 30, 100],
  ],
  小口に1個: [
    [10, 40, 100],
    [11, 40, 100],
  ],
  大口に1個: [
    [10, 40, 100],
    [10, 40, 101],
  ],
  小口に10個: [
    [10, 40, 100],
    [20, 40, 100],
  ],
  大口に10個: [
    [10, 40, 100],
    [10, 40, 110],
  ],
  率の一致: [
    [10, 20, 30],
    [9, 16, 27],
  ],
})
