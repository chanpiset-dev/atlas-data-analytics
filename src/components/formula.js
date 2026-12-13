import katex from 'katex'
import { symbolNames } from '../../content/glossary/symbols.js'
// TeX is authored locally. Dynamic expressions contain only validated numbers.
const tex = String.raw
function typeset(source, displayMode = false) {
  return katex.renderToString(source, {
    displayMode,
    throwOnError: true,
    trust: false,
    strict: 'error',
  })
}
const eq = (s) => '<div class="eq">' + typeset(s, true) + '</div>'
const prose = (s) =>
  '<p>' +
  s.replace(/@([^@]+)@/g, (_, v) =>
    symbolNames[v]
      ? '<button class="symbol" type="button" aria-label="' +
        symbolNames[v] +
        '" data-gloss="' +
        symbolNames[v] +
        '">' +
        typeset(v) +
        '</button>'
      : typeset(v),
  ) +
  '</p>'
const title = (s) => '<h3>' + s + '</h3>'
const sub = (s) => '<h4>' + s + '</h4>'
const act = (id, s) => '<button class="action" data-try="' + id + '">' + s + ' →</button>'
// Keep the relation in a single alignment column, even for approximate results.
export function aligned(left, rows) {
  return eq(
    tex`\begin{aligned}${left}${rows.map((row) => '&' + row).join(tex`\\[.45em]`)}\end{aligned}`,
  )
}
export { typeset, tex, eq, prose, title, sub, act }
