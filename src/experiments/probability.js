export const cells = ['AかつB', 'Aのみ', 'Bのみ', 'どちらでもない']

const unequal = { name: '遅延と欠品に異なる重みを置く', weights: [10, 20, 5, 65], event: 'a' }
const equal = { name: '4区分に同じ重みを置く', weights: [1, 1, 1, 1], event: 'a' }
const noA = { name: '入荷遅延が起こらないモデル', weights: [0, 0, 1, 3], event: 'a' }
const noB = { name: '欠品が起こらないモデル', weights: [0, 3, 0, 7], event: 'a' }
const refunds = {
  name: '結果ごとに損益を割り当てる',
  weights: [1, 2, 1, 0],
  values: [0, 2, 2, 4],
  selected: '2',
}
const spread = {
  name: '損益0・2・4円が起こり得る',
  weights: equal.weights,
  values: refunds.values,
  selected: '2',
}
const constant = {
  name: 'すべての結果で損益2円',
  weights: equal.weights,
  values: [2, 2, 2, 2],
  selected: '2',
}

export const probabilityExamples = {
  'event-probability': { unequal, equal },
  'conditional-probability': { unequal, noA, equal },
  'event-independence': { unequal, equal, noA },
  'bayes-theorem': { unequal, noB, equal },
  'random-variable': { refunds, spread },
  'discrete-distribution': { refunds, spread },
  expectation: { refunds, spread },
  'distribution-variance': { spread, constant, refunds },
}
