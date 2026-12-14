import { expansionExamples } from '../experiments/descriptive-expansion.js'
import { examples, labels } from '../experiments/scenarios.js'
import { weightedAverage } from '../mathematics/descriptive-expansion.js'
import { metrics } from '../mathematics/metrics.js'
import { meanComparison } from './mean-lab.js'
import { prose } from './formula.js'

const previews = {
  'central-limit-theorem': {
    application: '標本から全体の平均を見積もるとき、推定の精度を伝える区間に正規近似を使えるか判断するために用います。',
    summary: '同じ母集団から独立に標本を取り直し、毎回の平均を並べます。1回に取る数を増やすと、条件のもとで標準化した平均の分布は標準正規分布に近づきます。',
    hint: '実験で標本サイズを動かし、母集団を同じに保ったまま、平均の分布が金色の曲線にどう近づくか見ます。',
    figure: meanComparison,
  },
  'weighted-mean': {
    application: '複数のグループの平均をまとめるとき、取引1件や商品1個など、何を同じ重さで数えるかを決めて全体の値を求めます。',
    summary: '加重平均は、それぞれの値をどれだけ平均に効かせるか決められる平均です。大きい値の重みを増やすと、平均はその値に近づきます。',
    hint: '実験で商品Cの重みを3から1に下げ、実績を固定したまま平均が70個から50個に戻るのを見ます。',
    figure() {
      const { values, weights } = expansionExamples['weighted-mean'].sales
      const equal = weights.map(() => 1)
      const average = (w) => weightedAverage(values, w)
      return comparisonTable('同じ実績で、重みだけを変える', ['商品', ...labels],
        [['実績（個）', ...values], ['同じ重み', ...equal], ['Cを重く', ...weights]],
        `同じ重みでは <strong>${average(equal)}個</strong>、Cを重くすると <strong>${average(weights)}個</strong>。`)
    },
  },
  mae: {
    application: '予測方法を比べるとき、1件あたりのずれが元の単位で平均どれくらいかを見て、どの方法を使うか判断します。',
    summary: 'MAEは、予測が実績から1件あたり平均でどれだけ外れたかを表します。過大予測も過小予測も、ずれの大きさとして足します。',
    hint: '実験で商品Aの予測を実績に近づけ、Aのずれと全商品のMAEがどう小さくなるか見ます。',
    figure() {
      const m = metrics(...examples['相殺'])
      const signed = (v) => v > 0 ? '+' + v : String(v).replace('-', '−')
      return comparisonTable('ずれの向きと大きさを比べる', ['商品', ...labels],
        [['実績−予測（個）', ...m.e.map(signed)], ['ずれの大きさ（個）', ...m.abs]],
        `符号付きの誤差は平均0個。大きさの平均は <strong>約${m.mae.toFixed(1)}個</strong>。`)
    },
  },
}

function comparisonTable(caption, columns, rows, takeaway) {
  return `<figure class="entry-example">
    <table><caption>${caption}</caption>
      <thead><tr>${columns.map(text => `<th scope="col">${text}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${label}</th>${
        values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
    </table><figcaption>${takeaway}</figcaption>
  </figure>`
}

const enabled = new URLSearchParams(globalThis.location?.search).get('intro') === '1'
export function hasIntroPreview(id) {
  return enabled && Object.hasOwn(previews, id)
}

export function introApplication(id) {
  return prose(previews[id].application)
}

export function introPreview(id) {
  const { summary } = previews[id]
  return `<section class="entry-intro" aria-label="概念の導入">
    ${prose(summary)}
    <div class="entry-actions">
      <button class="action" data-go="lab">実験で確かめる →</button>
      <button class="action" data-go="use">応用を見る →</button>
    </div>
  </section>`
}

export function introComparison(id) {
  const { figure, hint } = previews[id]
  return `<details class="entry-comparison"><summary>比較例を見る</summary>${figure()}${prose(hint)}</details>`
}
