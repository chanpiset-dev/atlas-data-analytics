import { revealProperty } from './properties.js'
import { teach } from './lesson.js'
import { neighbors } from '../core/registry.js'
import { layout as positions } from '../atlas/layout.js'
const $ = (s) => document.querySelector(s)
export function mountDrawer(map, lab) {
  let current,
    savedTop = 0,
    opener = null
  const panel = $('#panel'),
    world = $('#world'),
    narrow = matchMedia('(max-width:1020px)')
  let returnTo = null,
    saved = null
  function showTab(name) {
    for (const b of document.querySelectorAll('[data-tab]')) {
      b.setAttribute('aria-pressed', String(b.dataset.tab === name))
      $('#' + b.dataset.tab).hidden = b.dataset.tab !== name
    }
    $('#experiment').hidden = !['lab', 'worked'].includes(name)
    $('#returnLab').hidden = !saved || name !== 'lab'
    $('#returnBottom').hidden = !returnTo || name !== 'lab'
    $('#scroll').scrollTop = 0
    lab.show(current.id, name)
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.tab || b.dataset.go) showTab(b.dataset.tab || b.dataset.go)
    if (b.dataset.property) {
      showTab('proof')
      revealProperty(b.dataset.property)
    }
    if (b.id === 'restore' || b.classList.contains('back-study')) {
      if (saved) lab.restore(saved)
      saved = null
      const origin = returnTo
      returnTo = null
      if (b.id === 'restore' || !origin) {
        showTab('lab')
        $('#example').focus({ preventScroll: true })
        return
      }
      showTab(origin.tab)
      $('#scroll').scrollTop = origin.top
      origin.button.focus({ preventScroll: true })
      return
    }
    if (b.dataset.try) {
      const tab = b.closest('#use') ? 'use' : 'proof'
      saved ??= lab.snapshot()
      $('#returnLab .back-study').hidden = false
      returnTo = { tab, top: $('#scroll').scrollTop, button: b }
      $('#returnLab .back-study').textContent = tab === 'proof' ? '← 性質に戻る' : '← 応用に戻る'
      $('#returnBottom').textContent = $('#returnLab .back-study').textContent
      showTab('lab')
      lab.tryExample(b.dataset.try)
      $('#returnLab .back-study').focus({ preventScroll: true })
    }
  })
  for (const event of ['pointerover', 'focusin', 'click'])
    panel.addEventListener(event, (e) => {
      const b = e.target.closest('.symbol')
      if (b) {
        const space = panel.getBoundingClientRect().right - b.getBoundingClientRect().left
        b.style.setProperty('--offset', Math.min(0, space - 162) + 'px')
        if (event === 'click') b.focus({ preventScroll: true })
      }
    })
  function layout() {
    world.inert = !!current && narrow.matches
  }
  narrow.onchange = layout
  return function show(c, target) {
    if (c?.id !== current?.id) {
      returnTo = null
      $('#returnLab .back-study').hidden = true
    }
    if (c && !current) {
      savedTop = world.scrollTop
      opener = document.activeElement === document.body ? map.node(c.id) : document.activeElement
    }
    current = c
    document.body.classList.toggle('open', !!c)
    panel.hidden = !c
    layout()
    map.select(c?.id)
    if (!c) {
      world.scrollTop = savedTop
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      return
    }
    panel.style.setProperty('--c', positions[c.id].color)
    $('#title').innerHTML = c.key + '<small>' + c.label + '</small>'
    $('#question').textContent = c.q
    $('#desc').textContent = c.motive
    $('#name').textContent = c.label
    $('#links').innerHTML =
      '<small>関連する概念</small>' +
      neighbors
        .get(c.id)
        .map(
          ([d, text, type, [link, summary]]) =>
            `<div class="related"><a href="#${link}" title="${text}"><small>${type}</small><span>${summary} ↗</span></a><a href="#${d.id}"><b style="--c:${positions[d.id].color}">${d.key} →</b></a></div>`,
        )
        .join('')
    teach(c.id)
    const jump = c.properties.includes(target)
    showTab(jump ? 'proof' : target === 'definition' ? 'definition' : 'lab')
    if (jump) {
      revealProperty(target)
      return
    }
    $('#close').focus({ preventScroll: true })
  }
}
