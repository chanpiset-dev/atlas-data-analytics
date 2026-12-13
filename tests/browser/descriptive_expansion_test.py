"""Phase 3.6 batch A. Check the new lessons and the affected Atlas routes."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = (Path(__file__).resolve().parents[2] / 'public/index.html').as_uri()
CASES = {
    'weighted-mean': ('加重平均', '70個'),
    'aggregation-grain': ('集計粒度', '40個'),
    'empirical-distribution': ('経験分布', '75%'),
    'quantile': ('分位点', '40個'),
    'iqr': ('四分位範囲', '50個'),
    'standard-deviation': ('標準偏差', '2.83ダース'),
    'standard-score': ('標準化得点', '1.22'),
}


def check(page, width):
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.set_default_timeout(4000)
    readout = page.locator('#series .readout')

    def tab(name):
        page.locator(f'[data-tab="{name}"]').click()

    def field(name, index=0):
        return page.locator(f'#series [data-field="{name}"]').nth(index)

    def select(name, option):
        field(name).select_option(option)

    def value(text):
        expect(readout).to_have_text(text)

    def fits():
        bad = page.evaluate("""[...document.querySelectorAll('#world,#map,#panel,#scroll,#series,.summary-table')]
            .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.id || el.className)""")
        assert not bad and not errors, (width, page.url, bad, errors)

    page.goto(BASE)
    page.evaluate('document.fonts.ready')
    for cid, (name, _) in CASES.items():
        page.fill('#search', name)
        expect(page.locator('#list a').first).to_have_attribute('href', '#' + cid)

    for domain, ids in [('aggregation', list(CASES)[:2]), ('distribution', list(CASES)[2:])]:
        page.goto(BASE + '#map/' + domain)
        nodes = page.locator('#sky .node')
        assert nodes.evaluate_all('xs=>xs.map(x=>x.hash.slice(1))') == ids
        boxes = nodes.evaluate_all('xs=>xs.map(x=>x.getBoundingClientRect().toJSON())')
        for i, a in enumerate(boxes):
            assert min(a['width'], a['height']) >= 44
            for b in boxes[:i]:
                assert (a['right'] <= b['left'] or b['right'] <= a['left'] or
                        a['bottom'] <= b['top'] or b['bottom'] <= a['top']), (width, domain, a, b)
        fits()

    for cid, (_, initial) in CASES.items():
        page.goto(BASE + '#' + cid)
        value(initial)
        fits()
        tab('definition')
        assert page.locator('#definition .katex').count() > 0
        tab('worked')
        expect(page.locator('#worked')).to_contain_text(initial)
        tab('proof')
        page.locator('#proof [data-series]:visible').first.click()
        value(initial)
        page.locator('#returnLab .back-study').click()
        expect(page.locator('#proof [data-series]:visible').first).to_be_focused()
        tab('use')
        page.locator('#use [data-series]').click()
        value(initial)
        page.locator('#returnLab .back-study').click()
        expect(page.locator('#use [data-series]')).to_be_focused()
        tab('quiz')
        exercise = page.locator('.exercise').first
        answer = 1 if cid in ('weighted-mean', 'aggregation-grain', 'empirical-distribution') else 0
        exercise.locator('button').nth(1 - answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('不正解')
        exercise.locator('.retry').click()
        exercise.locator('button').nth(answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('○ 正解')
        tab('lab')

        if cid == 'weighted-mean':
            field('weights', 2).fill('1')
            value('50個')
            for i in range(3):
                field('weights', i).fill('0')
            value('定義不可')
            field('weights').fill('')
            expect(page.locator('.summary-result')).to_contain_text('入力欄を確認')
            tab('worked')
            expect(page.locator('#worked')).to_contain_text('入力欄を確認')
        elif cid == 'aggregation-grain':
            select('grain', 'product')
            value('40個')
            select('grain', 'week')
            value('0個')
            field('forecast').fill('19')
            value('1個')
        elif cid == 'empirical-distribution':
            field('threshold').fill('39')
            value('25%')
        elif cid == 'quantile':
            field('percentile').fill('75')
            value('60個')
        elif cid == 'iqr':
            field('values', 3).fill('200')
            value('50個')
            tab('worked')
            expect(page.locator('#worked')).to_contain_text('全体の範囲は190個')
        elif cid == 'standard-deviation':
            select('scale', '12')
            value('33.94個')
        elif cid == 'standard-score':
            select('row', '1')
            value('-1.22')
            select('example', 'constant')
            value('定義不可')
        page.locator('#series .reset').click()
        if cid == 'standard-score':
            value('定義不可')
        else:
            value(initial)
        fits()
    assert page.locator('.katex-error').count() == 0

    page.goto(BASE + '#weighted-mean')
    field('weights', 2).fill('1')
    page.locator('#links a[href="#wape/W3"]').click()
    expect(page.locator('#prop-W3')).to_be_visible()
    page.locator('#backMap').click()
    value('50個')
    page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url.endswith('#map/aggregation')
    page.goto(BASE)
    for source, target in [('weighted-mean/WT1', 'wape'), ('standard-deviation/SD1', 'variance')]:
        page.locator('#cross button').click()
        page.locator('#path-picker button').filter(
            has_text='WAPEでは' if target == 'wape' else 'ダースを個に直す'
        ).click()
        source_id = source.split('/')[0]
        assert set(page.locator('.constellations .chosen').evaluate_all('xs=>xs.map(a=>a.hash)')) == {
            '#' + source_id, '#' + target,
        }
        expect(page.locator('#cross a')).to_have_attribute('href', '#' + source)
        page.locator('#cross a').click()
        expect(page.locator('#prop-' + source.split('/')[1])).to_be_visible()
        page.locator('#close').click()
        expect(page.locator('#cross a')).to_be_focused()
    fits()
    print(f'{width}px: 7 concepts × 6 tabs, calculations, questions, routes and focus bounds', flush=True)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(320, 700), (390, 844), (1024, 768), (1363, 936)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        check(page, width)
        page.close()
    browser.close()
