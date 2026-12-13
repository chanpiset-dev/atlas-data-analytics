const t = String.raw
export default {
  id: 'rolling-origin',
  key: 'ローリング起点評価',
  label: 'Rolling-origin evaluation',
  tags: '時系列交差検証 バックテスト expanding window ローリング 起点',
  q: '週ごとに予測し直した場合、何をそろえて成績を測る？',
  motive: '各起点で観測できた履歴を入れ直し、1週先と2週先の違いを比べる。',
  definition: {
    text: '複数の時点を予測起点として、起点のたびに利用可能な履歴で予測し、各予測を対象時点の実績で検証する。',
    symbols: t`予測起点の数を @K@、順に @T_k@、固定した予測期間を @h@ とする。@y_{T_k+h}@ は実績、@\hat y_{T_k+h\mid T_k}@ は起点時点の予測。@\sum@ は各起点についての和。`,
    formula: t`\mathrm{MAE}_h=\frac1K\sum_{k=1}^K\left|y_{T_k+h}-\hat y_{T_k+h\mid T_k}\right|`,
    reading:
      'この実験では訓練窓を起点まで拡張する。移動する固定長窓も選べるが、手法比較では同じ起点、予測期間、情報境界を使う。',
  },
  properties: ['FV3'],
  lead: 'FV3',
  application: {
    goal: '毎週更新する販売予測を比較する',
    example: '第4・5・6週末から、それぞれ1週先を通常のナイーブ法で予測する。',
    reading:
      '絶対誤差は8、10、6個。3起点のMAEは8個。2週先を評価するときは、同じ起点からの2週先同士を集計する。',
    limit: '評価時点が近ければ予測誤差は依存し得る。起点数をそのまま独立な標本数として扱わない。',
    preset: 'seasonal',
  },
  quiz: {
    prompt: '第4週末の2週先予測はどの週の実績で評価する？',
    choices: ['第5週', '第6週'],
    answer: 1,
    hint: '起点に予測期間2を足します。',
    why: '第6週の実績と比較します。',
  },
  challenge: {
    prompt: '本番で毎週更新するなら、複数起点の比較でそろえるものは？',
    choices: ['予測期間と対象週', '最も良い成績の起点だけ'],
    answer: 0,
    hint: '同じ予測課題を比べます。',
    why: '起点・対象週・予測期間が一致する条件で比較する。',
    ref: 'FV3',
  },
}
