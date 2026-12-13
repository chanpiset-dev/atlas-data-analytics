const t = String.raw
export default {
  id: 'chronological-split',
  key: '時系列分割',
  label: 'Chronological split',
  tags: '時系列 訓練 評価 ホールドアウト 時点 情報漏れ リーク',
  q: '予測した時点で使えたデータはどれ？',
  motive: '予測起点を第4〜6週に動かし、第7週の販促計画と確定実績の利用可否を確かめる。',
  definition: {
    text: '時系列に沿って訓練期間と後続の評価期間を分ける。予測を作る処理には、その起点で利用できた値だけを入れる。',
    symbols: t`時点を @t@、全期間の最後を @N@、固定する起点を @1\le T<N@ とする。観測 @y_t@ は実験では各週末に確定する。@\mathcal T@ と @\mathcal E@ は、それぞれ訓練と評価の時点集合。`,
    formula: t`\mathcal T=\{1,\ldots,T\},\qquad\mathcal E=\{T+1,\ldots,N\}`,
    reading:
      'カレンダー上の対象週だけでなく、特徴量や改訂データが利用可能になる日を照合する。区間を分けても、評価側の値で前処理を当てはめると先の情報が入る。',
  },
  properties: ['FV2'],
  lead: 'FV2',
  application: {
    goal: '第7週の販促予測に使える情報を決める',
    example: '第7週の販促計画は第5週末に確定し、第7週の販売実績は第7週末に確定。',
    reading: '第6週末を起点にした予測には確定済み計画を入れられる。実績は評価にだけ使う。',
    limit:
      '計画を後日改訂した場合は起点時点の版を用いる。欠損補完や標準化も評価データを使わずに当てはめる。',
    preset: 'seasonal',
  },
  quiz: {
    prompt: '第6週末から見て、第7週の確定販売数を入力にできる？',
    choices: ['できない', 'できる'],
    answer: 0,
    hint: '販売数が確定するのは第7週末。',
    why: '予測した時点には観測されていません。',
  },
  challenge: {
    prompt: '第5週末に確定した第7週の計画は、第6週末に使える？',
    choices: ['使える', '使えない'],
    answer: 0,
    hint: '対象週と情報の確定週を区別します。',
    why: '予測起点より前に同じ版が利用可能なので使える。',
    ref: 'FV2',
  },
}
