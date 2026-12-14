import { byId } from '../core/registry.js'

const pilot = new Set(['aggregation', 'forecast-validation'])
export const overviewBranchesEnabled = new URLSearchParams(globalThis.location?.search).get('branches') === '1'

export function isOverviewBranch(id) {
  return overviewBranchesEnabled && pilot.has(id)
}

export function overviewBranchPanels(fields, colors) {
  return fields.map(([id, field], i) => isOverviewBranch(id) ? `
    <section id="branch-${id}" class="overview-branch" data-branch-panel="${id}"
      aria-labelledby="branch-title-${id}" style="--branch-color:${colors[i % colors.length]}" hidden>
      <div class="overview-branch-heading">
        <h2 id="branch-title-${id}">${field.label}</h2>
        <button type="button" data-close-branch="${id}" aria-label="${field.label}の枝を閉じる">×</button>
      </div>
      <ul>${field.ids.map(concept => `<li><a href="#${concept}" data-overview-branch="${id}">${byId.get(concept).key}</a></li>`).join('')}</ul>
    </section>` : '').join('')
}

export function mountOverviewBranches(workspace) {
  const connector = workspace.querySelector('.overview-connector')
  const path = connector.querySelector('path')
  const buttons = [...workspace.querySelectorAll('[data-branch-toggle]')]
  const orbit = workspace.querySelector('.home-orbit')
  let expanded = null

  function drawConnector() {
    if (!expanded || workspace.hidden) return
    const button = buttons.find(b => b.dataset.branchToggle === expanded)
    const star = button.querySelector('.orbit-star').getBoundingClientRect()
    const heading = workspace.querySelector('#branch-title-' + expanded).getBoundingClientRect()
    const box = workspace.getBoundingClientRect()
    if (!box.width || !box.height) return

    const targetX = heading.left - box.left - 6
    const targetY = heading.top + heading.height / 2 - box.top
    const starX = star.left + star.width / 2 - box.left
    const starY = star.top + star.height / 2 - box.top
    let points
    if (workspace.classList.contains('branch-stacked')) {
      const side = starX < box.width / 2 ? 5 : box.width - 5
      const startX = starX + (side < starX ? -1 : 1) * star.width / 2
      const bendY = heading.top - box.top - 8
      points = `M${startX} ${starY} H${side} V${bendY} H${targetX} V${targetY}`
    } else {
      const area = orbit.getBoundingClientRect()
      const edge = area.right - box.left + 5
      if (star.left > area.left + area.width / 2) {
        points = `M${star.right - box.left} ${starY} H${edge} V${targetY} H${targetX}`
      } else {
        const startY = star.top - box.top
        points = `M${starX} ${startY} V8 H${edge} V${targetY} H${targetX}`
      }
    }
    connector.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
    path.setAttribute('d', points)
  }

  function updateLayout() {
    workspace.classList.toggle('branch-stacked', workspace.clientWidth < 840)
    drawConnector()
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
        workspace.querySelector('#branch-title-' + expanded).scrollIntoView({ block: 'nearest' })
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
  resize.observe(orbit)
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
