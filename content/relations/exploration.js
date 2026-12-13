import { forecastValidationPaths } from './forecast-validation.js'
import { samplingPaths } from './sampling.js'
import { bridges } from './descriptive.js'
import { probabilityPaths } from './probability.js'
import { expansionPaths } from './descriptive-expansion.js'

// Editorial order for the overview. Target IDs and experiment fields stay in bridges.
const prompts = [
  ['mae/A4', '共通予測', '全商品に同じ数を予測。ずれの大きさの平均を最小にするには？'],
  ['rmse/R4', '共通予測', '全商品に同じ数を予測。大外れを二乗で重く見るなら何個が最適？'],
  ['mae/A2', 'ばらつき', '平均で10個ずつ外れるのに、なぜRMSEは変わる？'],
  ['rmse/R2', '誤差の向き', '外れた個数は同じ。向きが変わると誤差の分散はどうなる？'],
  ['error/E1', '符号', '予測が実績を上回ったとき、誤差の符号はどうなる？'],
  ['me/M1', '相殺', '一つも当たらなくても、平均誤差はゼロになる？'],
  ['mape/P1', '商品別の率', '平均実績が同じでも、どの商品で1個外すかで誤差率が変わるのはなぜ？'],
  ['wape/W1', '平均実績', '平均で外れた個数を、全体の割合に直すには？'],
]
const copyPaths = prompts.map(([source, caption, question]) => {
  const bridge = bridges.find((b) => b.source === source)
  if (!bridge) throw Error('Unknown source ' + source)
  return { ...bridge, from: source.split('/')[0], caption, question }
})

export const paths = [...copyPaths, ...expansionPaths, ...probabilityPaths, ...samplingPaths, ...forecastValidationPaths]
