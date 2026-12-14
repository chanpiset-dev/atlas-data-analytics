import { orbit, spokes } from '../atlas/constellation.js'
import { mountSeries } from './series.js'
import { mountSummary } from './descriptive-expansion.js'
import { copySeries, fieldNames } from '../experiments/series.js'
import { bridges } from '../../content/relations/descriptive.js'
import { byId, themeOf, neighbors } from '../core/registry.js'
import { setSection } from '../core/router.js'
import { revealProperty, trialSettings, miniValues } from './properties.js'
import { teach, symbols } from './lesson.js'
import { hasIntroPreview, introWorked } from './intro-prototype.js'
import { layout as positions } from '../atlas/layout.js'
const $ = (s) => document.querySelector(s)
export function mountDrawer(map, lab) {
  let current,
    savedTop = 0,
    opener = null
  const panel = $('#panel'),
    world = $('#world'),
    tabs = $('#tabs'),
    narrow = matchMedia('(max-width:1020px)')
  const series = mountSeries()
  const summary = mountSummary()
  const definitionTab = tabs.querySelector('[data-tab=definition]')
  const experimentTab = tabs.querySelector('[data-tab=lab]')
  $('#see-related').onclick = () => {
    const first = $('#links .orbit-node')
    first?.focus()
    first?.closest('.concept-orbit').scrollIntoView({ block: 'center' })
  }
  let trial = null,
    back = null,
    activeTab
  const descriptive = () => current?.theme === 'descriptive'
  const hasSummary = () => current?.experiment === 'summary'
  const seriesExperiment = () => hasSummary() ? summary : series
  function showTab(name, source, enter) {
    const liveWorked = name === 'worked-live' && !descriptive() && !hasSummary()
    if (name === 'worked-live') name = 'worked'
    summary.pause()
    activeTab = name
    const preview = hasIntroPreview(current.id)
    const fixedWorked = preview && name === 'worked' && !trial && !liveWorked
    $('#worked').classList.toggle('fixed-example', fixedWorked)
    $('#liveWorked').hidden = name !== 'lab'
    for (const b of document.querySelectorAll('[data-tab]')) {
      b.setAttribute('aria-pressed', String(b.dataset.tab === name))
      $('#' + b.dataset.tab).hidden = b.dataset.tab !== name
    }
    $('#experiment').hidden = fixedWorked || descriptive() || hasSummary() || !['lab', 'worked'].includes(name)
    $('#returnLab').hidden = !trial || !['lab', 'worked'].includes(name)
    $('#returnBottom').hidden = !trial || name !== 'lab'
    $('#scroll').scrollTop = 0
    $('#series').hidden = true
    if (descriptive()) {
      if (name === 'worked') $('#worked').innerHTML = ''
      series.show(current.id, fixedWorked ? 'definition' : name, source, enter)
    } else if (hasSummary()) {
      if (name === 'worked') $('#worked').innerHTML = ''
      summary.show(current.id, fixedWorked ? 'definition' : name, !!enter)
    } else if (!fixedWorked) lab.show(current.id, name)
    if (fixedWorked) $('#worked').innerHTML = introWorked(current.id, symbols)
    setSection(liveWorked ? 'worked-live' : name === 'proof' ? current.lead : name, preview)
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.tab || b.dataset.go) {
      showTab(b.dataset.tab || b.dataset.go)
      if (b.closest('.entry-actions')) $(`#tabs [data-tab="${b.dataset.go}"]`).focus()
    }
    if (b.dataset.property) {
      showTab('proof')
      revealProperty(b.dataset.property)
    }
    if (b.id === 'restore' || b.classList.contains('back-study')) {
      const origin = trial
      trial = null
      if (origin?.series) seriesExperiment().restore(origin.series)
      else if (origin) lab.restore(origin.data)
      if (b.id === 'restore' || !origin) {
        showTab('lab')
        $(descriptive() || hasSummary() ? '#series select' : '#example').focus({ preventScroll: true })
        return
      }
      showTab(origin.tab)
      if (origin.property) setSection(origin.property)
      $('#scroll').scrollTop = origin.top
      origin.button.focus({ preventScroll: true })
      return
    }
    if (b.dataset.series) {
      trial = {
        tab: activeTab,
        top: $('#scroll').scrollTop,
        button: b,
        property: b.closest('.property')?.id.slice(5),
        series: seriesExperiment().snapshot(),
      }
      $('#returnLab .back-study').textContent =
        activeTab === 'use' ? '← 応用に戻る' : '← 性質に戻る'
      $('#returnBottom').textContent = $('#returnLab .back-study').textContent
      showTab('lab')
      seriesExperiment().example(b.dataset.series)
      $('#returnLab .back-study').focus({ preventScroll: true })
    }
    if (b.dataset.try) {
      const tab = b.closest('#quiz') ? 'quiz' : b.closest('#use') ? 'use' : 'proof'
      const settings = trialSettings(b)
      trial = {
        tab,
        top: $('#scroll').scrollTop,
        button: b,
        property: b.closest('.property')?.id.slice(5),
        data: lab.snapshot(),
      }
      $('#returnLab .back-study').textContent =
        tab === 'quiz' ? '← 問題に戻る' : tab === 'proof' ? '← 性質に戻る' : '← 応用に戻る'
      $('#returnBottom').textContent = $('#returnLab .back-study').textContent
      showTab(tab === 'quiz' ? 'worked' : 'lab')
      lab.tryExample(b.dataset.try, settings)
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
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-copy]')
    if (
      !e.ctrlKey &&
      !e.metaKey &&
      a &&
      !lab.results() &&
      !a.closest('.property')?.querySelector('.mini')
    ) {
      e.preventDefault()
      e.stopPropagation()
      showTab('lab')
      $('#edit input:invalid')?.focus()
    }
  })
  return function show(c, target, link, page, overviewBranch) {
    summary.pause()
    const fromSeries = descriptive()
    const returning = link?.id === 'backMap' ? back : null
    const source = link?.dataset.copy
      ? copySeries(
          link.dataset.copy,
          lab.results(),
          miniValues(link.closest('.property')?.querySelector('.mini')),
        )
      : null
    if (!c || returning) back = null
    else if (current && themeOf(c.id) !== themeOf(current.id)) {
      const prop = link?.closest('.property')
      const section =
        prop?.id.slice(5) ||
        (activeTab === 'proof'
          ? $('#proof .prop-title[aria-expanded=true]')?.dataset.toggle
          : activeTab)
      back = {
        id: current.id,
        section,
        top: $('#scroll').scrollTop,
        mini: miniValues(prop?.querySelector('.mini')),
        open: prop?.querySelector('details')?.open,
      }
    }
    $('#backMap').hidden = !back
    if (back) {
      $('#backMap').href = '#' + back.id + '/' + (back.section || 'lab')
      $('#backMap').textContent = '← ' + byId.get(back.id).key + ' に戻る'
    }
    // A new lesson replaces the source DOM. Keep the displayed data, retire its old return path.
    trial = null
    if (c && !current) {
      savedTop = overviewBranch ? history.state?.overviewTop ?? world.scrollTop : world.scrollTop
      opener = overviewBranch
        ? link || map.node(history.state?.overviewConcept || c.id)
        : document.activeElement === document.body ? link || map.node(c.id) : document.activeElement
    }
    if (current && link?.matches('.overview-child') &&
        opener?.dataset.overviewBranch === link.dataset.overviewBranch) opener = link
    const closing = !!current && !c
    current = c
    document.body.classList.toggle('open', !!c)
    panel.hidden = !c
    layout()
    map.select(c?.id, page, closing, overviewBranch)
    if (!c) {
      if (!closing) return
      world.scrollTop = savedTop
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      else if (opener?.matches('a') && $('#connection') && !$('#connection').hidden)
        $('#connection a')?.focus({ preventScroll: true })
      return
    }
    panel.style.setProperty('--c', positions[c.id]?.color || 'var(--mint)')
    $('#title').innerHTML = c.key + '<small>' + c.label + '</small>'
    $('#question').textContent = c.q
    $('#desc').textContent = hasIntroPreview(c.id) && c.id === 'central-limit-theorem'
      ? 'まず標本サイズを動かし、水色の棒の形と金色の曲線を見比べます。'
      : c.readerLesson?.hint ?? c.motive
    $('#name').textContent = c.label
    $('#links').innerHTML =
      '<small>関連する概念</small>' +
      neighbors
        .get(c.id)
        .map(
          ([d, text, type, [link, summary]]) =>
            `<div class="related"><a href="#${link}" title="${text}"><small>${type}</small><span>${summary} ↗</span></a><a href="#${d.id}"><b style="--c:${positions[d.id]?.color || 'var(--mint)'}">${d.key} →</b></a></div>`,
        )
        .join('')
    const connected = [...new Map(neighbors.get(c.id).map(([item]) => [item.id, item])).values()]
    if (connected.length) {
      const stars = connected.slice(0, 5)
      const points = orbit(stars.map(({ id }) => id), 31, 32)
      $('#links').insertAdjacentHTML('afterbegin', `<section aria-label="関連概念の星図">
        <div class="orbit-map concept-orbit"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${spokes(points)}</svg>
        <div class="orbit-root"><b>${c.key}</b></div>
        ${stars.map((star) => `<a class="orbit-node" href="#${star.id}" style="--x:${points[star.id].x}%;--y:${points[star.id].y}%;--c:${positions[star.id].color}"><span class="orbit-star" aria-hidden="true">✦</span><b>${star.key}</b></a>`).join('')}
        </div></section>`)
    }
    const related = bridges.filter((b) =>
      descriptive() ? b.target === c.id : b.source.split('/')[0] === c.id,
    )
    if (related.length)
      $('#links').insertAdjacentHTML(
        'beforeend',
        `<h4>ほかの地図 · ${descriptive() ? '予測評価' : '記述統計'}</h4>` +
          related
            .map(({ source, target, field, why }) =>
              descriptive()
                ? `<a href="#${source}">${why}<b>${byId.get(source.split('/')[0]).key} →</b></a>`
                : `<a href="#${target}" data-copy="${field}">実験の${fieldNames[field]}をコピー<b>${byId.get(target).key} →</b></a>`,
            )
            .join(''),
      )
    const firstTab = hasIntroPreview(c.id) ? definitionTab : experimentTab
    if (tabs.firstElementChild !== firstTab) tabs.prepend(firstTab)
    teach(c.id, link?.hasAttribute('data-model-comparison'))
    const jump = c.properties.includes(target)
    showTab(
      jump ? 'proof' :
        ['definition', 'worked', 'worked-live', 'quiz', 'use', 'lab'].includes(target) ? target :
          !target && !link?.dataset.copy && hasIntroPreview(c.id) ? 'definition' : 'lab',
      source,
      { share: fromSeries && !returning },
    )
    if (jump) {
      revealProperty(target)
      if (returning) {
        const prop = $('#prop-' + target)
        if (returning.open) prop.querySelector('details').open = true
        if (returning.mini?.level !== undefined) {
          const input = prop.querySelector('.mini input')
          input.value = returning.mini.level
          input.dispatchEvent(new Event('input', { bubbles: true }))
        } else if (returning.mini?.reverse) prop.querySelector('.flip').click()
      }
      if (!returning) return
    }
    if (returning) $('#scroll').scrollTop = returning.top
    $('#close').focus({ preventScroll: true })
  }
}
