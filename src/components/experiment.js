import { byId } from '../core/registry.js'
import {
  labels,
  examples,
  allocation,
  transformValues,
  signedTrial,
  commonPrediction,
} from '../experiments/scenarios.js'
import { metrics, sum, variance } from '../mathematics/metrics.js'
import { reason, fmt, signed, display } from '../core/format.js'
import { chart, extent, comparison } from '../visualizations/charts.js'
import { lesson } from './worked.js'
const $ = (s) => document.querySelector(s)
export function mountExperiment() {
  const panel = $('#panel'),
    range = $('#move input')
  let current,
    selected = 0,
    m
  const example = $('#example'),
    message = $('#message')
  example.innerHTML =
    Object.keys(examples)
      .map((k) => '<option>' + k + '</option>')
      .join('') + '<option disabled>編集中</option>'
  $('#edit tbody').innerHTML = labels
    .map(
      (l, i) =>
        `<tr data-item="${i}"><td><button>${l}</button></td>${['実績', '予測'].map((s, j) => `<td><input type="number" aria-label="商品${l}の${s}" min="0" max="9999" step="1" required inputmode="numeric" data-col="${j}"></td>`).join('')}<td></td></tr>`,
    )
    .join('')
  const fields = [...document.querySelectorAll('#edit tbody input')]
  const spread = $('#spread input'),
    fixed = $('#axis')
  const standard = () => ({ error: 100, me: 40, mae: 40, rmse: 40 })
  let base = null,
    ceilings = standard(),
    tab = 'lab'
  const read = () =>
    metrics(
      ...[0, 1].map((j) =>
        fields.filter((el) => +el.dataset.col === j).map((el) => el.valueAsNumber),
      ),
    )
  function highlight(i) {
    selected = i
    document.querySelectorAll('[data-item]').forEach((el) => {
      el.classList.toggle('lit', +el.dataset.item === i)
      if (el.matches('button')) el.setAttribute('aria-pressed', String(+el.dataset.item === i))
    })
    if (m && current === 'error') {
      $('#name').textContent = '商品' + labels[i] + 'の誤差'
      $('#value').textContent = signed(m.e[i]) + ' 個'
      $('#note').textContent =
        '商品' +
        labels[i] +
        'は ' +
        (m.e[i] === 0 ? '的中。' : m.abs[i] + ' 個の' + (m.e[i] > 0 ? '予測不足。' : '予測超過。'))
    }
    if (m && base && current === 'error')
      $('#delta').textContent = '変更前 ' + signed(base.e[i]) + ' 個 → ' + signed(m.e[i]) + ' 個'
  }
  for (const event of ['pointermove', 'click', 'focusin'])
    panel.addEventListener(event, (e) => {
      if (
        event === 'pointermove' &&
        (e.pointerType !== 'mouse' ||
          document.activeElement?.matches('tbody input') ||
          (!e.movementX && !e.movementY))
      )
        return
      const item = e.target.closest('[data-item]')
      if (item && +item.dataset.item !== selected) highlight(+item.dataset.item)
    })
  function write([y, f]) {
    fields.forEach((el, i) => (el.value = (i % 2 ? f : y)[Math.floor(i / 2)]))
  }
  let compareOpen = false,
    previousOpen = false
  function updateChart() {
    if (!m) return
    const k = current,
      lock = fixed.value === 'fixed'
    if (lock) ceilings[k] = Math.max(ceilings[k] || 0, extent(m, k), base ? extent(base, k) : 0)
    const openRows = [...document.querySelectorAll('#chart [data-zero][open]')].map(
      (el) => el.dataset.zero,
    )
    const prior = $('#chart .rate-compare')
    previousOpen = $('#chart .prior')?.open ?? previousOpen
    if (prior) compareOpen = prior.open
    const focused = $('#chart').contains(document.activeElement) ? document.activeElement : null
    const item = focused?.closest('[data-item]')?.dataset.item
    $('#chart').innerHTML = chart(k, m, lock ? base : null, lock ? ceilings[k] : 0)
    const alt = $('#chart .rate-compare')
    if ($('#chart .prior')) $('#chart .prior').open = previousOpen
    if (alt) alt.open = compareOpen
    document
      .querySelectorAll('#chart [data-zero]')
      .forEach((el) => (el.open = openRows.includes(el.dataset.zero)))
    if (focused) {
      const container = prior?.contains(focused) ? alt : $('#chart')
      const selector = item === undefined ? 'summary' : '[data-item="' + item + '"] button'
      container?.querySelector(selector)?.focus({ preventScroll: true })
    }
    const varianceOpen = $('.lab-variance')?.open
    $('#delta').textContent = base ? '変更前 ' + display(base, k) + ' → ' + display(m, k) : ''

    if (['符号を反転', '誤差を配分', '共通予測'].includes(example.value)) {
      $('#delta').textContent =
        'MAE ' +
        display(m, 'mae') +
        '　/　RMSE ' +
        display(m, 'rmse') +
        '　/　ME ' +
        display(m, 'me')
      if (example.value !== '共通予測')
        $('#delta').innerHTML +=
          '<details class="lab-variance"><summary>ばらつきを数値で見る</summary>平均との差を二乗して平均した値を分散と呼びます。<br>分散（個²）　絶対誤差 ' +
          fmt(variance(m.abs)) +
          ' ／ 符号付き誤差 ' +
          fmt(variance(m.e)) +
          '</details>'
    }
    if (example.value === '符号を反転')
      $('#delta').innerHTML +=
        '<div>' +
        (m.e[0] < 0
          ? '大きさだけが一致。MAEとRMSEは同じで、MEの絶対値は小さい。'
          : '符号も一致。3指標が等しい。') +
        '</div>'
    if (k === 'me')
      $('#delta').innerHTML += '<div>実績計 ' + m.total + ' 個 ／ 予測計 ' + sum(m.f) + ' 個</div>'
    if (k.endsWith('ape') && base)
      $('#delta').innerHTML +=
        '<div>MAE ' + display(base, 'mae') + ' → ' + display(m, 'mae') + '</div>'
    if (varianceOpen && $('.lab-variance')) $('.lab-variance').open = true
    highlight(selected)
  }
  function calculate() {
    $('#shiftOnly').hidden = true
    const invalid = fields.some((el) => !el.validity.valid)
    const split = example.value === '誤差を配分'
    $('#focusSpread').hidden = current !== 'rmse' || split || tab !== 'lab'
    const special = $('#special')
    const flip = example.value === '符号を反転',
      common = example.value === '共通予測'
    special.hidden = !(flip || common)
    if (flip) {
      special.innerHTML = '<button class="action" id="switchSign">商品Aの符号を反転</button>'
      $('#switchSign').onclick = () => {
        if (m) {
          base = m
          write(signedTrial(m.e[0] > 0))
          calculate()
          $('#switchSign').focus({ preventScroll: true })
        }
      }
    }
    if (common) {
      special.innerHTML = [40, 50]
        .map((q) => '<button class="action" data-common="' + q + '">全て' + q + '個</button>')
        .join('')
      special.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            base = m
            write(commonPrediction(+b.dataset.common))
            calculate()
            special
              .querySelector('[data-common="' + b.dataset.common + '"]')
              .focus({ preventScroll: true })
          }),
      )
    }
    $('#move').hidden = split || flip || common
    $('#spread').hidden = !split
    $('#even').hidden = !split
    $('#spread output').textContent = spread.value + ' / 10'
    message.textContent = invalid
      ? '全欄に 0〜9999 の整数を入力してください。計算を停止中です。'
      : ''
    $('#scale').disabled = range.disabled = invalid
    for (const id of ['chart', 'worked', 'note', 'all', 'delta'])
      $('#' + id).hidden = invalid || (id === 'worked' && tab !== 'worked')
    if (invalid) {
      m = null
      $('#value').textContent = '—'
      $('#move output').textContent = '—'
      $('#edit').open = true
      document.querySelectorAll('#edit tbody td:last-child').forEach((el) => (el.textContent = '—'))
      return
    }
    m = read()
    const k = current
    if (document.activeElement !== range || m.f[0] > +range.max)
      range.max = Math.min(9999, Math.max(50, Math.ceil(m.f[0] / 50) * 50, m.y[0] * 2))
    range.value = m.f[0]
    $('#move output').textContent = m.f[0] + ' 個'
    document
      .querySelectorAll('#edit tbody td:last-child')
      .forEach((el, i) => (el.textContent = signed(m.e[i])))
    $('#value').textContent = display(m, k)
    if (tab === 'worked') {
      const wasOpen = $('#worked details')?.open
      $('#worked').innerHTML = lesson(m, k)
      if (wasOpen) $('#worked details').open = true
    }
    $('#all').innerHTML =
      comparison(m) +
      [reason(m, 'mape'), reason(m, 'wape')]
        .filter(Boolean)
        .map((t) => '<p>' + t + '</p>')
        .join('')
    $('#note').textContent =
      reason(m, k) || byId.get(k).observation?.({ m, sum, fmt, display }) || ''
    if (
      ['mae', 'rmse'].includes(k) &&
      fmt(m.mae) === fmt(m.rmse) &&
      m.abs.some((a) => a !== m.abs[0])
    ) {
      const difference = variance(m.abs) / (m.rmse + m.mae)
      $('#note').textContent =
        '小数第2位までの表示は同じですが、RMSEの方が約 ' + fmt(difference) + ' 個大きくなります。'
    }
    updateChart()
  }
  function preset(name, { level = 0, reverse = false } = {}) {
    example.value = name
    selected = 0
    spread.value = level
    base = null
    ceilings = standard()
    write(
      name === '誤差を配分'
        ? allocation(level)
        : name === '符号を反転'
          ? signedTrial(reverse)
          : examples[name],
    )
    calculate()
    if (name === '符号を反転' || name === '共通予測') base = m
    if (name === '誤差を配分') {
      base = m
      ceilings.mae = ceilings.rmse = 30
      updateChart()
    }
  }
  fields.forEach((el) => {
    el.onfocus = () => {
      if (m) base = m
    }
    el.oninput = () => {
      selected = +el.closest('tr').dataset.item
      example.value = '編集中'
      calculate()
    }
  })
  range.onpointerdown = range.onkeydown = () => {
    if (m) base = m
  }
  range.oninput = () => {
    fields[1].value = range.value
    example.value = '編集中'
    calculate()
  }
  $('#even').onclick = () => {
    spread.value = 0
    spread.oninput()
  }
  spread.oninput = () => {
    write(allocation(+spread.value))
    calculate()
  }
  example.onchange = () => preset(example.value)
  fixed.onchange = updateChart
  function transform(op, afterOnly = false) {
    if (!m) {
      $('#edit').open = true
      return
    }
    const values = transformValues(
      fields.map((el) => Number(el.value)),
      op,
    )
    if (!values) {
      message.textContent = '変換後に上限の 9999 個を超えます。'
      return
    }
    if (!afterOnly && current.endsWith('ape') && m[current] === null) {
      message.textContent =
        reason(m, current) +
        (op === 'shift'
          ? '加算前の率がないため前後比較はできません。'
          : '10倍しても分母は0です。') +
        '入力を保持しました。'
      $('#shiftOnly').hidden = op !== 'shift'
      return
    }
    base = afterOnly ? null : m
    ceilings = {}
    fixed.value = 'fixed'
    fields.forEach((el, i) => (el.value = values[i]))
    example.value = '編集中'
    calculate()
  }
  $('#focusSpread').onclick = () => {
    preset('誤差を配分')
    spread.focus()
  }
  $('#shiftOnly').onclick = () => transform('shift', true)
  $('#scale').onclick = () => transform('ten')
  $('#reset').onclick = () => {
    fixed.value = 'fixed'
    preset('相殺')
  }
  write(examples['相殺'])
  return {
    show(id, section) {
      current = id
      tab = section
      calculate()
    },

    results() {
      return m
    },
    snapshot() {
      return {
        values: fields.map((el) => el.value),
        base,
        ceilings: { ...ceilings },
        selected,
        scenario: example.value,
        spread: spread.value,
        axis: fixed.value,
        compare: $('#chart .rate-compare')?.open ?? compareOpen,
        previous: $('#chart .prior')?.open ?? previousOpen,
        edit: $('#edit').open,
        all: $('#compareAll').open,
      }
    },
    restore(s) {
      fields.forEach((el, i) => (el.value = s.values[i]))
      base = s.base
      ceilings = { ...s.ceilings }
      selected = s.selected
      example.value = s.scenario
      spread.value = s.spread
      fixed.value = s.axis
      previousOpen = s.previous
      if ($('#chart .prior')) $('#chart .prior').open = s.previous
      compareOpen = s.compare
      if ($('#chart .rate-compare')) $('#chart .rate-compare').open = s.compare
      $('#edit').open = s.edit
      $('#compareAll').open = s.all
      calculate()
    },
    tryExample(test, settings) {
      if (test === 'ten' || test === 'shift') transform(test)
      else {
        fixed.value = 'fixed'
        preset(test, settings)
        if (current.endsWith('ape')) $('#chart .rate-compare').open = true
      }
    },
  }
}
