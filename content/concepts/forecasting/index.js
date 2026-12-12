import error from './forecast-error/index.js'
import me from './me/index.js'
import mae from './mae/index.js'
import rmse from './rmse/index.js'
import mape from './mape/index.js'
import wape from './wape/index.js'
export const lessons = [error, me, mae, rmse, mape, wape]
export const comparisons = {
  'model-ranking': {
    caption: '2商品の比較（小さい方が良い）',
    headers: ['モデル', '絶対誤差', 'MAPE', 'WAPE'],
    rows: [
      ['甲', '1、20 個', '15%', '19.09%'],
      ['乙', '4、5 個', '22.5%', '8.18%'],
    ],
    conclusion: '各商品を同じ重みで評価するなら甲、合計のずれを小さくするなら乙を選ぶ。',
  },
}
