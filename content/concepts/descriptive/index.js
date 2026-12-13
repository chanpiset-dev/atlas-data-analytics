import mean from './mean/index.js'
import median from './median/index.js'
import variance from './variance/index.js'

export const descriptive = [mean, median, variance].map((c) => ({ ...c, theme: 'descriptive' }))
export const notation = String.raw`同じ単位で測った有限個の実数を、等しい重みで扱う。個数を正の整数 @n@、番号を @i=1,\ldots,n@、各値を @x_i@ とする。`
export const average = String.raw`@\sum_{i=1}^{n}@ は全件の和を表す。算術平均を @\bar x@ と書く。`
