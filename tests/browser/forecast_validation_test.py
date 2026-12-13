"""Phase 3.6 batch D. Check the forecast validation lessons and the affected shared routes."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = (Path(__file__).resolve().parents[2] / 'public/index.html').as_uri()
CASES = {
    'naive-forecast': ('ナイーブ予測', '24個', 0, '14個'),
    'chronological-split': ('時系列分割', '訓練6週・評価3週', 0, '訓練6週・評価3週'),
    'rolling-origin': ('ローリング起点評価', '8個', 1, '8個'),
    'mase': ('MASE', '0.47', 0, '0.47'),
    'quantile-forecast': ('分位予測', '30個', 0, '30個'),
    'pinball-loss': ('ピンボール損失', '8個', 0, '8個'),
    'interval-coverage': ('予測区間の被覆率', '66.67%', 0, '66.67%'),
    'interval-score': ('区間スコア', '21.33個', 0, '21.33個'),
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

    page.goto(BASE + '#map/forecast-validation')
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
        expect(page.locator('.learning-figure')).to_be_visible()

        if cid == 'naive-forecast':
            field('period').select_option('2')
            value('14個')
            field('horizon').select_option('2')
            value('24個')
            field('horizon').select_option('3')
            value('14個')
            field('origin').select_option('4')
            field('period').select_option('6')
            value('定義不可')
        elif cid == 'chronological-split':
            page.locator('.summary-result details summary').click()
            assert page.locator('.summary-table tbody tr').all_inner_texts() == [
                '第7週の販促計画	第5週	可能', '第7週の確定販売数	第7週	不可',
            ]
            field('origin').select_option('4')
            value('訓練4週・評価5週')
            expect(page.locator('.summary-table tbody tr').first).to_contain_text('不可')
        elif cid == 'rolling-origin':
            field('horizon').select_option('2')
            value('3個')
            expect(page.locator('.summary-table')).to_contain_text('第4週→第6週')
        elif cid == 'mase':
            field('period').select_option('2')
            value('2.17')
            field('period').select_option('6')
            value('定義不可')
            tab('worked')
            expect(page.locator('#worked')).to_contain_text('履歴が足りません')
            field('example').select_option('constant')
            value('定義不可')
            expect(page.locator('#worked')).to_contain_text('基準誤差が0')
        elif cid == 'quantile-forecast':
            field('percentile').fill('50')
            value('20個')
            field('percentile').fill('51')
            value('30個')
            page.locator('.summary-lab > details summary').click()
            for i in range(4):
                field('weights', i).fill('0')
            value('定義不可')
        elif cid == 'pinball-loss':
            field('prediction').fill('30')
            value('2個')
            field('prediction').fill('20')
            value('0個')
        elif cid == 'interval-coverage':
            expect(page.locator('.summary-table tbody tr').first).to_contain_text('内')
            field('example').select_option('wide')
            value('66.67%')
            page.locator('.summary-lab > details summary').click()
            field('lower').fill('15')
            value('定義不可')
        elif cid == 'interval-score':
            expect(page.locator('.summary-table tbody tr').last).to_contain_text('50')
            field('example').select_option('wide')
            value('22個')
            field('nominal').select_option('90')
            value('32個')
        fits()

    page.goto(BASE + '#mase')
    field('example').select_option('seasonal')
    field('period').select_option('2')
    value('2.17')
    page.locator('#links .related a[href="#mae"]').click()
    expect(page.locator('#value')).to_have_text('6.67 個')
    page.locator('#backMap').click()
    value('2.17')
    page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url.endswith('#map/forecast-validation')

    page.goto(BASE)
    page.locator('[data-view=sky]').click()
    page.fill('#search', '評価期間のMAEを尺度で割るとき、何を訓練期間から求める？')
    page.locator('#list a[href="#mase/FV4"]').click()
    expect(page.locator('#prop-FV4')).to_be_visible()
    page.locator('#close').click()
    expect(page.locator('#list a[href="#mase/FV4"]')).to_be_focused()
    fits()
    print(f'{width}px: 8 lessons × 6 tabs; origin boundaries, forecasts, scores and return', flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(320, 700), (390, 844), (1024, 768), (1363, 936)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        check(page, width)
        page.close()
    browser.close()
