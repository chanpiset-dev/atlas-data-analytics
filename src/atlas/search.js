import { byId, lessons, properties, relations, themeOf } from '../core/registry.js'
import { paths } from '../../content/relations/exploration.js'
import { themes, layout } from './layout.js'

const normalize = (s) => String(s).normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
const names = (c) => [c.key, c.label, c.id, ...(c.id === 'mean' ? ['平均'] : [])].map(normalize)
const match = (term, words) =>
  term.split(' ').every((part) => normalize(words.join(' ')).includes(part))
const field = (c) => themes[themeOf(c.id)].label
function row(c, href, title, extra = '') {
  return `<a href="#${href}" style="--c:${layout[c.id].color}"><b>${c.key}</b><span>${title}<small>${field(c)}${extra}</small></span></a>`
}
export function searchResults(query) {
  const term = normalize(query)
  const groups = [[], [], [], []],
    seen = new Set()
  for (const c of lessons) {
    const keys = names(c)
    const exact = keys.includes(term)
    if (exact || match(term, [...keys, field(c), c.q, c.intro, c.tags, c.motive])) {
      groups[exact ? 0 : 1].push(row(c, c.id, c.q))
    }
    for (const id of c.properties) {
      const p = properties.get(id)
      if (seen.has(id) || !match(term, [id, p.title, p.aliases || '', p.claim])) continue
      seen.add(id)
      groups[2].push(row(c, c.id + '/' + id, p.title))
    }
  }
  for (const { source, question, from, target, why, caption } of paths) {
    const a = byId.get(from),
      b = byId.get(target)
    if (match(term, [question, why, a.key, b.key, caption]) && !seen.has(source.split('/')[1])) {
      groups[3].push(row(a, source, question, ' ↔ ' + field(b) + ' · ' + b.key))
      seen.add(source.split('/')[1])
    }
  }
  for (const r of relations) {
    if (
      match(term, [r.question, r.summary, r.kind]) &&
      !seen.has(r.href.split('/')[1]) &&
      !seen.has(r.href)
    ) {
      seen.add(r.href)
      groups[3].push(row(byId.get(r.href.split('/')[0]), r.href, r.question, ' · ' + r.kind))
    }
  }
  const titles = ['完全一致', '概念', '性質', '関係から探す']
  return (
    groups
      .map((g, i) =>
        g.length ? `<h3>${titles[i]} <small>${g.length}件</small></h3>` + g.join('') : '',
      )
      .join('') || '<p>該当なし。「平均」「大外れ」「ゼロ」などを試してください。</p>'
  )
}
