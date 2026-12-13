const t = String.raw
export default {
  id: 'weighted-mean',
  key: '加重平均',
  label: 'Weighted mean',
  tags: '重み ウェイト 重み付き平均 加重算術平均',
  q: '同じ実績でも、重みを変えると平均はどう動く？',
  motive: '商品Cの重みを3から1に減らし、等しい重みの場合と比べる。',
  definition: {
    text: '各値に重みを掛けて足し、重みの合計で割る。',
    symbols: t`同じ単位の実数値を @x_i@、非負の重みを @w_i@ とする。番号は @i=1,\ldots,n@、件数は @n\ge1@。@\sum@ は全件の和。重みの総和は正とし、加重平均を @m_w@ と書く。`,
    formula: t`m_w=\frac{\sum_{i=1}^n w_ix_i}{\sum_{i=1}^n w_i}`,
    reading:
      '重み0の値の寄与は0。重みがすべて0なら定義できない。重みの単位が共通なら、加重平均の単位は元の値と同じ。',
  },
  properties: ['WT1'],
  lead: 'WT1',
  application: {
    goal: '販売単価を全体で比較する',
    example: '同じ週に店舗Aは1個を100円、店舗Bは3個を200円で販売した。',
    reading:
      '1件を1店舗とした平均単価は150円。販売1個を単位にした平均単価は@700/4=175@円。後者は販売数量で重み付けする。',
    limit: '対象取引に値引き・返品が含まれる場合は、売上と販売数量の定義をそろえる。',
    preset: 'sales',
  },
  quiz: {
    prompt: '10、40、100個に重み1、1、3を置くと？',
    choices: ['50個', '70個'],
    answer: 1,
    hint: '重みの合計は5。',
    why: '(10+40+300)÷5＝70。',
  },
  challenge: {
    prompt: '重み1、1、3を2、2、6に変えると？',
    choices: ['同じ値', '2倍の値'],
    answer: 0,
    hint: '分子・分母が何倍になるか。',
    why: 'どちらも2倍になるため、比は同じ。',
    ref: 'WT1',
  },
}
