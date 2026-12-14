export const descriptiveRelations = [
  {
    from: 'mean',
    to: 'median',
    kind: '比較',
    forward: '順位で中心を測る',
    reverse: '合計から中心を測る',
    question: '最大値を増やすと、どちらが動く？',
    summary: '3件以上のデータで最大値を一つだけ大きくすると、合計を使う算術平均は上がる一方、中央の順位で決まる中央値は変わらない。',
    href: 'median/D1',
  },
  {
    from: 'mean',
    to: 'variance',
    kind: '定義',
    forward: '平均との差を二乗する',
    reverse: '偏差の基準を確認する',
    question: '平均との差をそのまま足すと？',
    summary: '各データから算術平均を引いた差を足すと0になるので、分散では差を二乗してから平均し、散らばりを測る。',
    href: 'variance/definition',
  },
  {
    from: 'median',
    to: 'variance',
    kind: '応用',
    forward: '中心の外側を見る',
    reverse: '順位の中心を見る',
    question: '中央値が同じなら、散らばりも同じ？',
    summary: '中央値が同じデータでも値の散らばりは違いうるので、分散でその違いを比べられる。',
    href: 'variance/V1',
  },
]
// The field denotes the series copied out of the forecast lab, never a reverse write.
export const bridges = [
  { source: 'error/E1', target: 'mean', field: 'e', why: '誤差をならすと、どちら向きにずれる？' },
  { source: 'me/M1', target: 'mean', field: 'e', why: '平均誤差を符号付きのまま調べる' },
  { source: 'mae/A4', target: 'median', field: 'y', why: '共通予測で絶対誤差の平均を最小にする' },
  { source: 'rmse/R4', target: 'mean', field: 'y', why: '共通予測で二乗誤差の平均を最小にする' },
  { source: 'mae/A2', target: 'variance', field: 'abs', why: 'MAEとRMSEの差を分散で読み解く' },
  { source: 'rmse/R2', target: 'variance', field: 'e', why: '符号を残した誤差の分散を調べる' },
  { source: 'mape/P1', target: 'mean', field: 'y', why: '商品別の実績と平均実績の違いを確かめる' },
  { source: 'wape/W1', target: 'mean', field: 'y', why: 'MAEを全体の割合に直す分母を確認する' },
]
