import error from './forecast-error/index.js'
import me from './me/index.js'
import mae from './mae/index.js'
import rmse from './rmse/index.js'
import mape from './mape/index.js'
import wape from './wape/index.js'
export const lessons = [error, me, mae, rmse, mape, wape]
export const comparisons = {
  'model-ranking': {
    actual: [10, 100],
    models: [
      ['Model X', 11, 120],
      ['Model Y', 14, 105],
      ['Model Z', 12, 111],
    ],
  },
}
