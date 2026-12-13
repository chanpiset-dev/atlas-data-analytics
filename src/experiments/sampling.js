import { customDistribution } from '../mathematics/mean-simulation.js'
const inverse = { name: '右下がりの直線', weights: [1, 1, 1, 0], x: [-1, 0, 1, 0], y: [2, 0, -2, 0] }
const dependent = { name: 'U字型：二乗', weights: [1, 1, 1, 0], x: [-1, 0, 1, 0], y: [1, 0, 1, 0] }
const aligned = { name: '右上がりの直線', weights: [1, 1, 1, 0], x: [-1, 0, 1, 0], y: [-2, 0, 2, 0] }
const constant = { name: '横一直線：Yが一定', weights: [1, 1, 1, 0], x: [-1, 0, 1, 0], y: [2, 2, 2, 2] }

export const samplingExamples = {
  'joint-distribution': {
    weighted: { name: '遅延と欠品の4区分', weights: [10, 20, 5, 65], given: 'yes' },
    zero: { name: '遅延なし', weights: [0, 0, 1, 3], given: 'yes' },
  },
  covariance: { dependent, aligned, inverse },
  'pearson-correlation': { aligned, inverse, dependent, constant },
  'random-sample': {
    iid: { name: '復元抽出で2回選ぶ', mode: 'iid' },
    without: { name: '非復元抽出で2回選ぶ', mode: 'without' },
  },
  'sampling-distribution': {
    iid: { name: '独立に2回選ぶ', mode: 'iid', size: '2' },
    without: { name: '戻さず2回選ぶ', mode: 'without', size: '2' },
  },
  'standard-error': {
    iid: { name: '独立に4回選ぶ', mode: 'iid', size: '4' },
    without: { name: '4個をすべて非復元抽出する', mode: 'without', size: '4' },
  },
  'central-limit-theorem': {
    small: { name: '1件から形を見る', size: 1, distribution: 'exponential', ...customDistribution },
    large: { name: '64件の標本平均', size: 64, distribution: 'exponential', ...customDistribution },
  },
}
