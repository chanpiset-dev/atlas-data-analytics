// Stable IDs keep relations independent of display order.
export const relations = [
  ['error', 'me', '符号を残して平均', '個別の過不足に戻る', '定義'],
  ['error', 'mae', '絶対値を平均', '誤差の向きを確かめる', '定義'],
  ['error', 'rmse', '二乗平均の平方根', '大外れの向きを確認', '定義'],
  ['me', 'mae', '平均誤差の絶対値は MAE 以下', '相殺された量を見る', '不等式'],
  ['mae', 'rmse', 'MAE は RMSE 以下', '等号の条件を確かめる', '不等式'],
  ['mae', 'mape', '個数と商品別の割合を比較', '少量商品の影響を確認', '実務比較'],
  ['mae', 'wape', '平均実績で割り百分率へ', '平均実績から個数へ戻す', '導出'],
  ['mape', 'wape', '均等から実績比へ', '各商品を等しく扱う', '実務比較'],
]
export const kinds = ['定義', '導出', '不等式', '実務比較']
