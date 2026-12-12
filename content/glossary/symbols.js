export const symbolNames = {
  n: '商品の総数',
  i: '商品の番号',
  y_i: '実績',
  '\\hat y_i': '予測',
  e_i: '実績から予測を引いた差',
  '|e_i|': '絶対誤差',
  '\\sum': '全商品についての和',
  '\\sum_{i=1}^n': '1番目から最後の商品までの和',
}
export const proofNotation = String.raw`商品数を正の整数 @n@、商品番号を @i@ とする。同じ週の実績 @y_i@ と予測 @\hat y_i@ は同じ単位で非負とし、誤差を @e_i=y_i-\hat y_i@ とする。`
