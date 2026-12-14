import { byId } from '../core/registry.js'
import { expansionExamples } from '../experiments/descriptive-expansion.js'
import { examples, labels } from '../experiments/scenarios.js'
import { weightedAverage } from '../mathematics/descriptive-expansion.js'
import { metrics } from '../mathematics/metrics.js'
import { meanComparison } from './mean-lab.js'
import { eq, prose, sub, tex, title } from './formula.js'
import { cltApplication } from '../../content/concepts/sampling/central-limit-theorem/index.js'
import weightedMean, { weightedMeanApplication } from '../../content/concepts/aggregation/weighted-mean/index.js'
import mae, { maeApplication } from '../../content/concepts/forecasting/mae/index.js'
import median, { medianApplication } from '../../content/concepts/descriptive/median/index.js'
import conditional, { conditionalApplication } from '../../content/concepts/probability/conditional-probability/index.js'
import split, { splitApplication } from '../../content/concepts/forecast-validation/chronological-split/index.js'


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
  median: {
    application: medianApplication,
    summary: '中央値は、値を小さい順に並べたときの中央です。偶数件なら中央の2値を平均します。',
    hint: '実験で一番長い納品日数を25日から55日へ動かし、中央値が変わるか見ます。',
    figure: () => comparisonTable('最も長い1件だけが延びる', ['並べた位置', '最初', '中央', '最後'],
      [['最長25日', 2, 3, 25], ['最長55日', 2, 3, 55]], 'どちらも中央値は3日。'),
    worked: medianWorked,
  },
  'conditional-probability': {
    application: conditionalApplication,
    summary: '条件付き確率は、条件に合う結果だけに絞ったとき、知りたい事象がどれくらい起こるかを表します。',
    hint: '実験で欠品しなかった遅延の重みを20から40に増やし、遅延の中での欠品割合を見ます。',
    figure: () => comparisonTable('同じ10件でも、分母で意味が変わる', ['対象', '分子', '分母'],
      [['全入荷で遅延と欠品', 10, 100], ['遅延の中で欠品', 10, 30]], '遅延が判明した後に見る割合は約33%です。'),
    worked: conditionalWorked,
  },
  'chronological-split': {
    application: splitApplication,
    summary: '時系列分割では、ある時点までのデータで予測方法を作り（訓練）、その後の期間で評価します。予測の入力には、作った時点で使えた情報を用います。',
    hint: '実験で予測起点を第6週末から第4週末に戻し、第7週の販促計画を使えるか見ます。',
    figure: () => comparisonTable('第6週末に第7週を予測する', ['情報', '使える時点', '予測に使用'],
      [['第7週の販促計画', '第5週末', 'できる'], ['第7週の販売実績', '第7週末', 'できない']], '対象は同じ第7週でも、使える時点が違います。'),
    worked: splitWorked,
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

export function hasIntroPreview(id) {
  return Boolean(byId.get(id)?.readerLesson) || Object.hasOwn(previews, id)
}

export function introApplication(id) {
  const { heading, introduction, exampleHeading, example, decision, limit } = (byId.get(id).readerLesson ?? previews[id]).application
  return title(heading) + prose(introduction) + sub(exampleHeading) +
    prose(example) + prose(decision) + prose(limit) +
    (id === 'central-limit-theorem' ? '' : '<div class="entry-actions"><button class="action" data-go="worked">具体例で計算を見る →</button></div>')
}

export function introPreview(id) {
  const { summary } = byId.get(id).readerLesson ?? previews[id]
  return `<section class="entry-intro" aria-label="概念の導入">
    ${prose(summary)}
    <div class="entry-actions">
      <button class="action" data-go="lab">実験で確かめる →</button>
      <button class="action" data-go="use">応用を見る →</button>
    </div>
  </section>`
}

export function introComparison(id) {
  const lesson = byId.get(id).readerLesson
  if (lesson) return comparisonTable(...lesson.comparison)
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

export function introWorked(id, symbolsForWorked) {
  const concept = byId.get(id)
  if (concept.readerLesson) {
    const worked = concept.readerLesson.worked
    return title(worked.title) + sub('使う式と記号') +
      symbolsForWorked(id) + eq(concept.definition.formula) +
      sub('事例の値を入れる') + prose(worked.scenario) + eq(worked.equation) +
      sub('結果の意味') + prose(worked.meaning)
  }
  if (id === 'central-limit-theorem') return cltWorked()
  if (id === 'weighted-mean') return weightedMeanWorked()
  if (id === 'mae') return maeWorked()
  return previews[id].worked()
}

function medianWorked() {
  return title('納品日数の中央を求める') +
    prose('ある月の4件は、記録順に11日、3日、2日、4日で納品されました。並べ替えて通常の納期を考える手がかりを求めます。') +
    prose(tex`小さい方から @i@ 番目を @x_{(i)}@ とします。件数は @n=4=2k@ なので @k=2@ です。偶数件の中央値 @m@ は、中央の2値の平均です。`) +
    eq(median.definition.formula) +
    prose(tex`日数を小さい順に並べると @2,3,4,11@ 日です。中央は @x_{(2)}=3@ 日と @x_{(3)}=4@ 日になります。`) +
    eq(tex`m=\frac{x_{(2)}+x_{(3)}}2=\frac{3+4}2=3.5\ \text{日}`) +
    prose('中央値は3.5日です。この例では中央の2件の間にある値です。最も長い11日だけがさらに延びても、中央の2件が同じなら中央値は変わりません。')
}

function conditionalWorked() {
  return title('遅延の連絡が来た入荷を調べる') +
    prose(tex`過去の入荷200件のうち40件が遅延し、そのうち12件で欠品しました。遅延を @A@、欠品を @B@ として、遅延の連絡を受けた入荷のうち欠品した割合を求めます。`) +
    eq(conditional.definition.formula) +
    prose(tex`この記録の観測割合で見積もります。条件に当たる @A@ は40件、両方に当たる @A\cap B@ は12件です。全200件に対する割合を上の式に代入します。`) +
    eq(tex`P(B\mid A)=\frac{12/200}{40/200}=\frac{12}{40}=30\%`) +
    prose('遅延した入荷10件あたり約3件で欠品がありました。全200件のうち遅延と欠品がともに起きた割合は6%で、こちらは対象が全入荷です。')
}

function splitWorked() {
  return title('予測に使える情報を仕分ける') +
    prose(tex`週次販売を12週分そろえ、第8週末に第9週の販売を予測する手順を再現します。最後の週を @N=12@、予測を作る起点を @T=8@ とします。`) +
    eq(split.definition.formula) +
    prose(tex`したがって訓練 @\mathcal T@ は第1〜8週、評価 @\mathcal E@ は第9〜12週です。第9週の販促計画が第7週末に既に確定していれば、時点は @7\le8@ なので第9週の予測に使えます。`) +
    prose(tex`第9週の販売実績が確定するのは第9週末です。@9>8@ なので第8週末の入力には使えず、予測を出したあと第9週の評価に使います。情報の対象週と利用できる時点を両方記録すると、同じ判定を繰り返せます。`)
}
