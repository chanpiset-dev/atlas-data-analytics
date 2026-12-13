const t = String.raw
export default {
  id: 'random-variable',
  key: '確率変数',
  label: 'Random variable',
  tags: '写像 結果 数値 X 確率変数',
  q: '結果を数値に写すと何を比較できる？',
  motive: '同じ損益に写る2区分を選び、結果区分と値の違いを確かめる。',
  definition: {
    text: '実験の結果を実数に対応させる規則。どの結果が起こるかに応じて、対応する数値が決まる。',
    symbols: t`有限の結果集合を @\Omega@、一つの結果を @\omega@、実数全体を @\mathbb{R}@ とする。各結果に割り当てる値を @X(\omega)@ と書く。`,
    formula: t`X:\Omega\longrightarrow\mathbb{R}`,
    reading:
      '異なる結果に同じ値を割り当ててよい。ただし、同じ結果には一つの値を割り当てる。確率は結果の出やすさ、Xの値は測る量。',
  },
  properties: ['PC5'],
  lead: 'PC5',
  application: {
    goal: '遅延・欠品の結果を損益で比較する',
    example: '遅延のみと欠品のみは異なる結果だが、どちらの損益も2円とするモデルを考える。',
    reading:
      '損益に着目すると、2円という同じ値にまとまる。原因区分を区別したいときは元の区分も保持する。',
    limit: '損益への割り当ては対象業務に応じて決める。写像を決めただけでは各値の確率は決まらない。',
    preset: 'refunds',
  },
  quiz: {
    prompt: '遅延のみと欠品のみがともに2円に対応してよい？',
    choices: ['よい', 'よくない'],
    answer: 0,
    hint: '値への対応が一対一である必要はありません。',
    why: '異なる結果でも測りたい数値が等しいことがあります。',
  },
  challenge: {
    prompt: '同じ結果に損益2円と4円を両方割り当てられる？',
    choices: ['一つの確率変数でも割り当てられる', 'この結果の記述のままでは割り当てられない'],
    answer: 1,
    hint: '一つの結果に対応する値は一つです。',
    why: '結果を細かく定義するか、別の確率変数で表します。',
    ref: 'PC5',
  },
}
