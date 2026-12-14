import { expansionExamples } from '../experiments/descriptive-expansion.js'
import { examples, labels } from '../experiments/scenarios.js'
import { weightedAverage } from '../mathematics/descriptive-expansion.js'
import { metrics } from '../mathematics/metrics.js'
import { meanComparison } from './mean-lab.js'
import { eq, prose, sub, tex, title } from './formula.js'
import { cltApplication } from '../../content/concepts/sampling/central-limit-theorem/index.js'
import weightedMean, { weightedMeanApplication } from '../../content/concepts/aggregation/weighted-mean/index.js'
import mae, { maeApplication } from '../../content/concepts/forecasting/mae/index.js'

const previews = {
  'central-limit-theorem': {
    summary: '同じ母集団から独立に標本を取り直し、毎回の平均を並べます。1回に取る数を増やすと、条件のもとで標準化した平均の分布は標準正規分布に近づきます。',
    hint: '実験で標本サイズを動かし、母集団を同じに保ったまま、平均の分布が金色の曲線にどう近づくか見ます。',
    figure: meanComparison,
    application: cltApplication,
  },
  'weighted-mean': {
    application: weightedMeanApplication,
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
    application: maeApplication,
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
  const { heading, introduction, exampleHeading, example, decision, limit } = previews[id].application
  return title(heading) + prose(introduction) + sub(exampleHeading) +
    prose(example) + prose(decision) + prose(limit) +
    (id === 'central-limit-theorem' ? '' : '<div class="entry-actions"><button class="action" data-go="worked">具体例で計算を見る →</button></div>')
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

function weightedMeanWorked() {
  return title('全体の平均納期を求める') +
    prose('同じ月に、取引先Aからの納品は2件で平均4日、取引先Bからは6件で平均6日でした。納品1件を一票として、全8件の平均納期を求めます。') +
    sub('使う式') +
    prose(tex`取引先の番号を @i@、取引先の数を @n@、その取引先の平均納期を @x_i@、納品件数を @w_i@ とします。各平均に件数を掛けて足し、合計件数で割ると全件の加重平均 @m_w@ が求まります。`) +
    eq(weightedMean.definition.formula) +
    sub('件数を重みにする') +
    prose(tex`Aを @i=1@、Bを @i=2@ とすると、@n=2@ です。Aは @x_1=4@ 日、@w_1=2@ 件、Bは @x_2=6@ 日、@w_2=6@ 件です。`) +
    eq(tex`\begin{aligned}
m_w &= \frac{2\times4+6\times6}{2+6} \\
    &= \frac{44}{8}=5.5\ \text{日}
\end{aligned}`) +
    sub('結果の意味') +
    prose('全8件をまとめると、1件あたりの平均納期は5.5日です。6件を占めるBの納品が結果に強く効くので、平均はBの6日に近づきます。取引先を一票として平均する場合は5日になり、取引先1社あたりの平均納期を表します。')
}

function maeWorked() {
  return title('予測のずれを測る') +
    prose('店の担当者が、ある週の販売個数の予測を振り返ります。同じ週に予測した3商品について、1商品あたり平均で何個外れたかを求めます。') +
    sub('使う式') +
    prose(tex`商品番号を @i@、商品数を @n@、実績を @y_i@、予測を @\hat y_i@ とします。誤差 @e_i=y_i-\hat y_i@ の絶対値を足し、商品数で割った値がMAEです。`) +
    eq(mae.definition.formula) +
    sub('実績と予測から計算する') +
    prose(tex`今回は @n=3@ です。商品1・2・3の実績 @y_i@ は順に24・18・12個、予測 @\hat y_i@ は30・15・12個でした。`) +
    eq(tex`\begin{aligned}
e_1 &= 24-30=-6 \\
e_2 &= 18-15=+3 \\
e_3 &= 12-12=0
\end{aligned}`) +
    eq(tex`\begin{aligned}
\mathrm{MAE} &= \frac{|-6|+|+3|+|0|}{3} \\
             &= \frac{6+3+0}{3}=3\ \text{個}
\end{aligned}`) +
    sub('結果の意味') +
    prose('MAEは3個です。予測が実績から外れた大きさを、商品1件あたりで平均した値です。過大予測も過小予測も大きさとして足し、的中した商品も分母の3件に含めます。')
}

function cltWorked() {
  return title('倉庫の処理時間を監視する') +
    prose('倉庫では、受付から梱包完了までの平均時間が普段より長くなったら、作業の滞りを調べます。普段の平均は40分、1件ごとの標準偏差は12分です。ある日の64件の平均が43分だったとき、普段どおりの条件でもこの水準に達する頻度を、同じ条件から独立に抽出するとして見積もります。') +
    sub('使う式') +
    prose(tex`普段の平均を @\mu@、1件ごとの標準偏差を @\sigma@、調べる件数を @n@ とします。平均を取り直したときのばらつき（標準誤差）を @\mathrm{SE}_n@ とすると、次の式で求めます。`) +
    eq(tex`\mathrm{SE}_n=\frac{\sigma}{\sqrt n}`) +
    prose(tex`次に、調査の目安とする平均時間 @a@ が普段の平均より標準誤差何個分上にあるかを、標準化した値 @z_n(a)@ で表します。`) +
    eq(tex`z_n(a)=\frac{a-\mu}{\mathrm{SE}_n}`) +
    prose(tex`正規近似が妥当なら、標本平均が @a@ 以上になる確率は @1-\Phi(z_n(a))@ で見積もれます。@\Phi(z)@ は標準正規分布で @z@ 以下に入る確率です。`) +
    sub('64件で調べる') +
    eq(tex`\begin{aligned}
\mathrm{SE}_{64}&=\frac{12}{\sqrt{64}}=1.5\ \text{分}\\
z_{64}(43)&=\frac{43-40}{1.5}=2\\
1-\Phi(2)&\approx 2.3\%
\end{aligned}`) +
    sub('16件で調べる') +
    eq(tex`\begin{aligned}
\mathrm{SE}_{16}&=\frac{12}{\sqrt{16}}=3\ \text{分}\\
z_{16}(43)&=\frac{43-40}{3}=1\\
1-\Phi(1)&\approx 16\%
\end{aligned}`) +
    sub('この差をどう読むか') +
    prose('普段と同じ処理状況で同じ件数の調査を繰り返すと、平均が43分以上になるのは、正規近似では64件なら100回中約2回、16件なら約16回です。同じ3分の上振れでも、64件の平均はばらつきが小さいため、普段の変動だけで起きることはよりまれです。') +
    prose('毎回43分以上で調査を始めるルールなら、64件ずつ見る方が普段どおりの日に調査を始める頻度は下がります。実際に滞りがあったかは、当日の作業記録も合わせて判断します。とくに16件での近似精度は、処理時間の分布の形に依存します。')
}

export function introWorked(id) {
  if (id === 'central-limit-theorem') return cltWorked()
  if (id === 'weighted-mean') return weightedMeanWorked()
  return maeWorked()
}
