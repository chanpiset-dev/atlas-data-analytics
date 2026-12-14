import { byId, relations } from '../core/registry.js'
import { orbit, spokes } from './constellation.js'
import { layout } from './layout.js'

// Neighboring slots keep the shortest relationship lines readable in each field.
const branchLayouts = {
  forecasting: {
    height: 345,
    mobile: [[25, 10], [74, 10], [62, 33], [20, 34], [24, 61], [74, 61]],
    desktop: [[24, 17], [57, 9], [53, 41], [25, 63], [80, 24], [83, 69]],
  },
  aggregation: { height: 175, mobile: [[28, 19], [72, 19]], desktop: [[64, 26], [64, 58]] },
  descriptive: { height: 238, mobile: [[26, 14], [74, 14], [50, 56]], desktop: [[30, 15], [77, 38], [34, 67]] },
  distribution: {
    height: 325,
    mobile: [[26, 11], [74, 11], [74, 38], [26, 38], [26, 68]],
    desktop: [[28, 13], [74, 17], [78, 46], [29, 45], [35, 77]],
  },
  probability: {
    height: 405,
    left: true,
    mobile: [[26, 30], [26, 9], [74, 9], [74, 30], [26, 52], [74, 52], [74, 74], [26, 74]],
    desktop: [[25, 30], [35, 12], [77, 10], [79, 32], [29, 53], [74, 56], [78, 82], [34, 80]],
  },
  sampling: {
    height: 405,
    left: true,
    mobile: [[26, 12], [74, 32], [74, 8], [26, 35], [26, 59], [74, 58], [74, 80]],
    desktop: [[27, 15], [53, 20], [80, 12], [20, 40], [37, 65], [68, 60], [80, 86]],
  },
  'forecast-validation': {
    height: 405,
    left: true,
    mobile: [[26, 9], [74, 9], [74, 29], [26, 29], [26, 53], [74, 53], [26, 73], [74, 73]],
    desktop: [[25, 9], [66, 16], [75, 37], [28, 32], [25, 59], [72, 57], [29, 82], [73, 81]],
  },
}
export const overviewBranchesEnabled = new URLSearchParams(globalThis.location?.search).get('branches') === '1'

export function isOverviewBranch(id) {
  return overviewBranchesEnabled && Object.hasOwn(branchLayouts, id)
}

export function overviewBranchPanels(fields, colors) {
  return fields.map(([id, field], i) => isOverviewBranch(id) ? `
    <section id="branch-${id}" class="overview-branch" data-branch-panel="${id}"
      aria-label="${field.label}の概念" style="--branch-color:${colors[i % colors.length]};--branch-height:${branchLayouts[id].height}px" hidden>
      ${field.ids.map(concept => `<a href="#${concept}" class="overview-child" data-overview-branch="${id}" style="--concept-color:${layout[concept].color}">
        <span class="overview-child-star" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${layout[concept].path}"/></svg>
        </span><b>${byId.get(concept).key}</b>
      </a>`).join('')}
      <div class="overview-line-legend">
        <span>分野に属する</span><span>概念の関係</span>
      </div>
      <button class="overview-branch-close" type="button" data-close-branch="${id}"
        aria-label="${field.label}の枝を閉じる">枝を閉じる</button>
    </section>` : '').join('')
}

export function mountOverviewBranches(workspace) {
  const connector = workspace.querySelector('.overview-connector')
  const orbitMap = workspace.querySelector('.home-orbit')
  const nodes = [...orbitMap.querySelectorAll('[data-orbit-field]')]
  const fields = nodes.map(node => node.dataset.orbitField)
  const buttons = nodes.filter(node => node.matches('[data-branch-toggle]'))
  const reasons = workspace.querySelector('.overview-reasons')
  const detail = reasons.querySelector('.overview-detail-link')
  const world = workspace.closest('#world')
  let expanded = null, picked = null, opened = null, previousLayout

  function highlightPaths() {
    connector.classList.toggle('has-selection', !!picked)
    for (const line of connector.querySelectorAll('path')) {
      const { from, to } = line.dataset
      line.classList.toggle('is-related', !!picked && (from === picked || to === picked))
    }
  }

  function revealStars(selected, related) {
    const top = world.getBoundingClientRect().top + 8
    const bottom = reasons.getBoundingClientRect().top - 8
    const bounds = [selected, ...related].map(star => star.getBoundingClientRect())
    const first = Math.min(...bounds.map(rect => rect.top))
    const last = Math.max(...bounds.map(rect => rect.bottom))
    if (last - first > bottom - top) {
      world.scrollTop += Math.max(bounds[0].bottom - bottom, Math.min(0, bounds[0].top - top))
      return
    }
    world.scrollTop += Math.max(last - bottom, Math.min(0, first - top))
  }

  function fitReasons() {
    if (reasons.hidden) return
    const list = reasons.querySelector('ul')
    const clipped = list.scrollHeight > list.clientHeight
    reasons.classList.toggle('overview-reasons-dense', clipped)
    if (clipped) list.setAttribute('tabindex', '0')
    else list.removeAttribute('tabindex')
  }

  function choose(id, reveal = false) {
    if (id === picked) return
    picked = id
    const panel = expanded && workspace.querySelector(`#branch-${expanded}`)
    const stars = new Map(panel ? [...panel.querySelectorAll('.overview-child')].map(star => [star.hash.slice(1), star]) : [])
    const selected = stars.get(id)
    for (const star of workspace.querySelectorAll('.overview-child')) {
      star.toggleAttribute('data-selected', star === selected)
      if (star === selected) star.setAttribute('aria-describedby', 'overview-relation-reasons')
      else star.removeAttribute('aria-describedby')
    }
    reasons.hidden = !selected
    highlightPaths()
    if (!selected) return

    const explanations = relations.filter(({ from, to }) =>
      (from === id && stars.has(to)) || (to === id && stars.has(from))
    )
    reasons.querySelector('strong').textContent = byId.get(id).key
    const list = reasons.querySelector('ul')
    reasons.querySelector('.overview-scroll-hint').textContent = `全${explanations.length}件・スクロールで続きを読む`
    list.replaceChildren(...explanations.map(({ from, to, summary }) => {
      const line = document.createElement('li')
      const other = document.createElement('b')
      other.textContent = byId.get(from === id ? to : from).key
      line.append(other, `　${summary}`)
      return line
    }))
    fitReasons()
    list.scrollTop = 0
    detail.href = '#' + id
    detail.dataset.overviewBranch = expanded
    detail.setAttribute('aria-label', `${byId.get(id).key}の詳細を開く`)
    if (reveal) {
      revealStars(selected, explanations.map(({ from, to }) => stars.get(from === id ? to : from)))
    }
  }

  function arrangeOrbit(stacked, left) {
    const mode = (expanded || '') + (stacked ? '/vertical' : '/horizontal')
    if (mode === previousLayout) return
    previousLayout = mode
    const angle = stacked ? Math.PI / 2 : left ? Math.PI : 0
    const rotation = expanded ? angle - 2 * Math.PI * (fields.indexOf(expanded) / fields.length - .25) : 0
    const points = orbit(fields, 34, expanded && stacked ? 32 : 36, rotation)
    for (const node of nodes) {
      const { x, y } = points[node.dataset.orbitField]
      node.style.setProperty('--x', x + '%')
      node.style.setProperty('--y', y + '%')
    }
    orbitMap.querySelector('svg').innerHTML = spokes(points)
  }

  function membership(id, d) {
    return `<path class="overview-membership" data-to="${id}" d="${d}"/>`
  }

  function drawBranches(stacked, left) {
    const box = workspace.getBoundingClientRect()
    if (!expanded || !box.width || !box.height) return
    const parent = workspace.querySelector(`[data-branch-toggle="${expanded}"] .orbit-star`).getBoundingClientRect()
    const children = [...workspace.querySelectorAll(`#branch-${expanded} .overview-child`)]
    const positions = branchLayouts[expanded][stacked ? 'mobile' : 'desktop']
    for (const [i, link] of children.entries()) {
      const [x, y] = positions[i]
      link.style.setProperty('--x', (left ? 100 - x : x) + '%')
      link.style.setProperty('--y', y + '%')
    }

    const parentX = parent.left + parent.width / 2 - box.left
    const parentY = parent.top + parent.height / 2 - box.top
    const stars = new Map(children.map(link => {
      const star = link.querySelector('.overview-child-star').getBoundingClientRect()
      return [link.hash.slice(1), {
        x: star.left + star.width / 2 - box.left,
        y: star.top + star.height / 2 - box.top,
        radius: star.width / 2,
      }]
    }))
    const paths = [...stars].map(([id, { x, y, radius }]) => {
      const angle = Math.atan2(y - parentY, x - parentX)
      const startX = parentX + Math.cos(angle) * parent.width / 2
      const startY = parentY + Math.sin(angle) * parent.height / 2
      if (stacked) {
        const start = startY
        const end = y - radius
        const spread = (end - start) * .45
        return membership(id, `M${startX} ${start} C${startX} ${start + spread} ${x} ${end - spread} ${x} ${end}`)
      }
      const side = left ? -1 : 1
      const start = startX
      const end = x - side * radius
      const spread = (end - start) * .45
      return membership(id, `M${start} ${startY} C${start + spread} ${startY} ${end - spread} ${y} ${end} ${y}`)
    })
    connector.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
    const related = relations.filter(({ from, to }) => stars.has(from) && stars.has(to)).map(({ from, to }) => {
      const a = stars.get(from), b = stars.get(to)
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      const dx = Math.cos(angle), dy = Math.sin(angle)
      return `<path class="overview-relation" data-from="${from}" data-to="${to}" d="M${a.x + a.radius * dx} ${a.y + a.radius * dy} L${b.x - b.radius * dx} ${b.y - b.radius * dy}"/>`
    })
    connector.innerHTML = paths.concat(related).join('')
    highlightPaths()
  }

  function updateLayout() {
    const stacked = workspace.clientWidth < 840
    const left = !stacked && branchLayouts[expanded]?.left === true
    workspace.classList.toggle('branch-stacked', stacked)
    workspace.classList.toggle('branch-left', left)
    arrangeOrbit(stacked, left)
    fitReasons()
    drawBranches(stacked, left)
  }

  function setBranch(id) {
    const next = isOverviewBranch(id) ? id : null
    if (next !== expanded) {
      choose(null)
      expanded = next
      workspace.classList.toggle('branch-expanded', !!expanded)
      for (const button of buttons) {
        const active = button.dataset.branchToggle === expanded
        button.setAttribute('aria-expanded', String(active))
        workspace.querySelector('#' + button.getAttribute('aria-controls')).hidden = !active
        if (active) workspace.style.setProperty('--active-branch', button.style.getPropertyValue('--c'))
      }
      connector.toggleAttribute('hidden', !expanded)
    }
    updateLayout()
  }

  function change(id) {
    setBranch(id)
    history.replaceState({ ...history.state, overviewField: expanded, overviewSelection: picked }, '')
  }

  workspace.addEventListener('click', (event) => {
    const star = event.target.closest('.overview-child')
    if (star && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      const id = star.hash.slice(1)
      if (id !== picked) {
        // With a lesson open, let the router follow the star in the same drawer.
        if (!opened) event.preventDefault()
        choose(id, !opened)
        history.replaceState({ ...history.state, overviewSelection: id }, '')
      }
    }
    const toggle = event.target.closest('[data-branch-toggle]')
    if (toggle) {
      const id = toggle.dataset.branchToggle
      change(expanded === id ? null : id)
      if (expanded && event.detail && workspace.classList.contains('branch-stacked')) {
        workspace.querySelector(`#branch-${expanded} .overview-child`).scrollIntoView({ block: 'nearest' })
      }
    }
    const close = event.target.closest('[data-close-branch]')
    if (close) {
      change(null)
      buttons.find(b => b.dataset.branchToggle === close.dataset.closeBranch)?.focus()
    }
  })

  const resize = new ResizeObserver(updateLayout)
  resize.observe(workspace)
  resize.observe(orbitMap)
  document.fonts?.ready.then(updateLayout)
  setBranch(history.state?.overviewBranch || history.state?.overviewField)
  choose(history.state?.overviewConcept || history.state?.overviewSelection || null)
  return {
    setBranch,
    select(id) {
      opened = id ?? null
      if (opened && workspace.querySelector(`#branch-${expanded} a[href="#${opened}"]`)) choose(opened)
      for (const link of workspace.querySelectorAll('.overview-child')) {
        if (id && link.hash === '#' + id) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    },
  }
}
