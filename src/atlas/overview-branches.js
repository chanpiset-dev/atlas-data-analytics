import { byId } from '../core/registry.js'
import { orbit, spokes } from './constellation.js'

const pilot = new Set(['aggregation', 'forecast-validation'])
export const overviewBranchesEnabled = new URLSearchParams(globalThis.location?.search).get('branches') === '1'

export function isOverviewBranch(id) {
  return overviewBranchesEnabled && pilot.has(id)
}

// Arrange the larger field across two outward bands on PC and three tiers on phones.
function branchPositions(count, stacked, left) {
  if (count === 2) return stacked ? [[28, 20], [72, 20]] : [[57, 32], [72, 66]]
  if (stacked) return [[20, 13], [80, 13], [15, 43], [43, 43], [83, 43], [19, 74], [53, 74], [85, 74]]
  const fan = [[66, 9], [83, 29], [83, 42], [83, 71], [66, 91], [18, 25], [18, 54], [18, 78]]
  return left ? fan.map(([x, y]) => [100 - x, y]) : fan
}

export function overviewBranchPanels(fields, colors) {
  return fields.map(([id, field], i) => isOverviewBranch(id) ? `
    <section id="branch-${id}" class="overview-branch" data-branch-panel="${id}"
      aria-label="${field.label}の概念" style="--branch-color:${colors[i % colors.length]}" hidden>
      ${field.ids.map(concept => `<a href="#${concept}" class="overview-child" data-overview-branch="${id}">
        <span class="overview-child-star" aria-hidden="true">✦</span><b>${byId.get(concept).key}</b>
      </a>`).join('')}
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
  let expanded = null, previousLayout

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

  function drawBranches(stacked, left) {
    const box = workspace.getBoundingClientRect()
    if (!expanded || !box.width || !box.height) return
    const parent = workspace.querySelector(`[data-branch-toggle="${expanded}"] .orbit-star`).getBoundingClientRect()
    const children = [...workspace.querySelectorAll(`#branch-${expanded} .overview-child`)]
    const positions = branchPositions(children.length, stacked, left)
    for (const [i, link] of children.entries()) {
      const [x, y] = positions[i]
      link.style.setProperty('--x', x + '%')
      link.style.setProperty('--y', y + '%')
    }

    const parentX = parent.left + parent.width / 2 - box.left
    const parentY = parent.top + parent.height / 2 - box.top
    const paths = children.map(link => {
      const star = link.querySelector('.overview-child-star').getBoundingClientRect()
      const x = star.left + star.width / 2 - box.left
      const y = star.top + star.height / 2 - box.top
      const angle = Math.atan2(y - parentY, x - parentX)
      const startX = parentX + Math.cos(angle) * parent.width / 2
      const startY = parentY + Math.sin(angle) * parent.height / 2
      if (stacked) {
        const start = startY
        const end = y - star.height / 2
        const spread = (end - start) * .45
        return `M${startX} ${start} C${startX} ${start + spread} ${x} ${end - spread} ${x} ${end}`
      }
      const side = left ? -1 : 1
      const start = startX
      const end = x - side * star.width / 2
      const spread = (end - start) * .45
      return `M${start} ${startY} C${start + spread} ${startY} ${end - spread} ${y} ${end} ${y}`
    })
    connector.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
    connector.innerHTML = paths.map(d => `<path d="${d}"/>`).join('')
  }

  function updateLayout() {
    const stacked = workspace.clientWidth < 840
    const left = !stacked && expanded === 'forecast-validation'
    workspace.classList.toggle('branch-stacked', stacked)
    workspace.classList.toggle('branch-left', left)
    arrangeOrbit(stacked, left)
    drawBranches(stacked, left)
  }

  function setBranch(id) {
    const next = isOverviewBranch(id) ? id : null
    if (next !== expanded) {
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
    history.replaceState({ ...history.state, overviewField: expanded }, '')
  }

  workspace.addEventListener('click', (event) => {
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
  return {
    setBranch,
    select(id) {
      for (const link of workspace.querySelectorAll('[data-overview-branch]')) {
        if (id && link.hash === '#' + id) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    },
  }
}
