import { examples } from '../src/experiments/scenarios.js'
export const cases = Object.values(examples)
for (let a = 0; a <= 50; a++)
  cases.push([
    [10, 40, 100],
    [a, 30, 100],
  ])
cases.push(
  [
    [9999, 1, 9999],
    [0, 9999, 9999],
  ],
  [
    [0, 0, 0],
    [0, 0, 0],
  ],
  [
    [1, 1, 1],
    [0, 2, 0],
  ],
)
for (let i = 0; i < 120; i++)
  cases.push([
    [i % 7, i % 11, i % 5],
    [i % 13, i % 19, i % 23],
  ])
