"""Phase 3.6 batch C. Check the sampling lessons and the affected shared routes."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = (Path(__file__).resolve().parents[2] / 'public/index.html').as_uri()
CASES = {
    'joint-distribution': ('同時分布', '33.33%', 0, '33.33%'),
    'covariance': ('共分散', '0', 1, '0'),
    'pearson-correlation': ('ピアソン相関', '1', 0, '1'),
    'random-sample': ('無作為標本', '25%', 0, '16.67%'),
    'sampling-distribution': ('標本分布', '25%', 0, '25%'),
    'standard-error': ('標準誤差', '0.25', 0, '0.25'),
    'central-limit-theorem': ('中心極限定理', None, 0, None),
}


def check(page, width):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(4500)
    readout = page.locator('#series .readout')

    def tab(name):
        page.locator(f'[data-tab="{name}"]').click()

    def field(name, index=0):
        return page.locator(f'#series [data-field="{name}"]').nth(index)

    def value(expected):
        expect(readout).to_have_text(expected)

    def fits():
        bad = page.evaluate("""[...document.querySelectorAll('#world,#map,#panel,#scroll,#series,.summary-table')]
          .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.id || el.className)""")
        assert not bad and not errors, (width, page.url, bad, errors)
        assert page.locator('.katex-error').count() == 0

    page.goto(BASE)
    page.evaluate('document.fonts.ready')
    for cid, (name, _, _, _) in CASES.items():
        page.fill('#search', name)
        expect(page.locator('#list a').first).to_have_attribute('href', '#' + cid)

    page.goto(BASE + '#map/sampling')
    nodes = page.locator('#sky .node')
    assert nodes.evaluate_all('xs=>xs.map(x=>x.hash.slice(1))') == list(CASES)
    boxes = nodes.evaluate_all('xs=>xs.map(x=>x.getBoundingClientRect().toJSON())')
    for i, a in enumerate(boxes):
        assert min(a['width'], a['height']) >= 44
        for b in boxes[:i]:
            assert (a['right'] <= b['left'] or b['right'] <= a['left'] or
                    a['bottom'] <= b['top'] or b['bottom'] <= a['top']), (width, i, a, b)
    fits()

    for cid, (_, expected, answer, proof_value) in CASES.items():
        page.goto(BASE + '#' + cid)
        if expected is None:
            expected = readout.inner_text()
            proof_value = expected
        value(expected)
        tab('definition')
        assert page.locator('#definition .katex').count() > 0
        tab('worked')
        expect(page.locator('#worked')).to_contain_text(expected)
        tab('proof')
        page.locator('#proof [data-series]:visible').first.click()
        value(proof_value)
        page.locator('#returnLab .back-study').click()
        expect(page.locator('#proof [data-series]:visible').first).to_be_focused()
        tab('use')
        page.locator('#use [data-series]').click()
        value(expected)
        page.locator('#returnLab .back-study').click()
        expect(page.locator('#use [data-series]')).to_be_focused()
        tab('quiz')
        exercise = page.locator('.exercise').first
        exercise.locator('button').nth(1 - answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('× 不正解')
        exercise.locator('.retry').click()
        exercise.locator('button').nth(answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('○ 正解')
        tab('lab')

        if cid == 'joint-distribution':
            field('given').select_option('no')
            value('7.14%')
            field('example').select_option('zero')
            value('定義不可')
        elif cid == 'covariance':
            field('example').select_option('aligned')
            value('1.33')
        elif cid == 'pearson-correlation':
            field('example').select_option('constant')
            value('定義不可')
        elif cid == 'random-sample':
            field('mode').select_option('without')
            value('16.67%')
        elif cid == 'sampling-distribution':
            field('mode').select_option('without')
            value('16.67%')
            field('size').select_option('4')
            value('0%')
            expect(page.locator('.summary-table')).to_contain_text('100%')
        elif cid == 'standard-error':
            field('mode').select_option('without')
            value('0')
        elif cid == 'central-limit-theorem':
            field('distribution').select_option('uniform')
            expect(page.locator('.learning-figure')).to_have_count(2)
            bars = page.locator('rect.density-bar')
            assert bars.count() == 25
            assert bars.evaluate_all("""rects => rects.every(r =>
                Math.abs(r.getBBox().height - Number(r.getAttribute('height'))) < 0.1)""")
            field('size').fill('16')
            expect(page.locator('.sample-slider output')).to_have_text('16')
            page.locator('[data-play]').click()
            expect(page.locator('[data-pause]')).to_be_enabled()
            page.wait_for_function("Number(document.querySelector('.sample-slider input').value) > 16")
            page.locator('[data-pause]').click()
            expect(page.locator('[data-play]')).to_be_enabled()
            page.locator('[data-restart]').click()
            expect(field('size')).to_have_value('1')
            field('distribution').select_option('custom')
            page.locator('.summary-lab > details summary').click()
            for i in range(3):
                field('weights', i).fill('0')
            value('定義不可')
        fits()

    page.goto(BASE + '#standard-error')
    value('0')
    page.locator('#links .orbit-node[href="#standard-deviation"]').click()
    value('2.83ダース')
    page.locator('#backMap').click()
    value('0')
    page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url.endswith('#map/sampling')

    page.goto(BASE)
    page.locator('[data-view=sky]').click()
    page.fill('#search', '遅延と欠品の同時分布から、遅延を条件とする欠品確率を読むには？')
    page.locator('#list a[href="#joint-distribution/SC1"]').click()
    expect(page.locator('#prop-SC1')).to_be_visible()
    page.locator('#close').click()
    expect(page.locator('#list a[href="#joint-distribution/SC1"]')).to_be_focused()
    fits()
    print(f'{width}px: 7 lessons × 6 tabs; map, search, sampling, histogram and return', flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(320, 700), (390, 844), (1024, 768), (1363, 936)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        check(page, width)
        page.close()
    browser.close()
