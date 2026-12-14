"""Phase 3.6 batch B. Check the probability lessons and the affected shared routes."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = (Path(__file__).resolve().parents[2] / 'public/index.html').as_uri()
CASES = {
    'event-probability': ('事象と確率', '30%', 0),
    'conditional-probability': ('条件付き確率', '33.33%', 0),
    'event-independence': ('事象の独立性', '独立でない', 1),
    'bayes-theorem': ('ベイズの定理', '66.67%', 0),
    'random-variable': ('確率変数', '2円', 0),
    'discrete-distribution': ('離散確率分布', '2種類', 1),
    'expectation': ('期待値', '1.5円', 0),
    'distribution-variance': ('確率分布の分散', '2円²', 0),
}


def check(page, width):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(4500)
    readout = page.locator('#series .readout')

    def tab(name):
        page.locator(f'[data-tab="{name}"]').click()

    def field(name, index=0):
        fields = page.locator(f'#series [data-field="{name}"]')
        target = fields.locator(f'xpath=self::*[@data-index="{index}"]') if name in ('values', 'weights') else fields
        folded = target.locator('xpath=ancestor::details[not(@open)]')
        while folded.count():
            folded.last.locator(':scope > summary').click()
        return target

    def value(expected):
        expect(readout).to_have_text(expected)

    def fits():
        bad = page.evaluate("""[...document.querySelectorAll('#world,#map,#panel,#scroll,#series,.summary-table')]
          .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.id || el.className)""")
        assert not bad and not errors, (width, page.url, bad, errors)
        assert page.locator('.katex-error').count() == 0

    page.goto(BASE)
    page.evaluate('document.fonts.ready')
    for cid, (name, _, _) in CASES.items():
        page.fill('#search', name)
        expect(page.locator('#list a').first).to_have_attribute('href', '#' + cid)

    page.goto(BASE + '#map/probability')
    nodes = page.locator('#sky .node')
    assert nodes.evaluate_all('xs=>xs.map(x=>x.hash.slice(1))') == list(CASES)
    boxes = nodes.evaluate_all('xs=>xs.map(x=>x.getBoundingClientRect().toJSON())')
    for i, a in enumerate(boxes):
        assert min(a['width'], a['height']) >= 44
        for b in boxes[:i]:
            assert (a['right'] <= b['left'] or b['right'] <= a['left'] or
                    a['bottom'] <= b['top'] or b['bottom'] <= a['top']), (width, i, a, b)
    fits()

    for cid, (_, expected, answer) in CASES.items():
        page.goto(BASE + '#' + cid)
        expect(page.locator('#definition')).to_be_visible()
        tab('lab')
        value(expected)
        tab('definition')
        assert page.locator('#definition .katex').count() > 0
        tab('worked')
        expect(page.locator('#worked .katex').last).to_be_visible()
        tab('proof')
        page.locator('#proof [data-series]:visible').first.click()
        value('独立' if cid == 'event-independence' else expected)
        page.locator('#returnLab .back-study').click()
        expect(page.locator('#proof [data-series]:visible').first).to_be_focused()
        tab('use')
        page.locator('#use [data-go=worked]').click()
        expect(page.locator('#worked .katex').last).to_be_visible()
        tab('quiz')
        exercise = page.locator('.exercise').first
        exercise.locator('button').nth(1 - answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('× 不正解')
        exercise.locator('.retry').click()
        exercise.locator('button').nth(answer).click()
        expect(exercise.locator('[role=status]')).to_contain_text('○ 正解')
        tab('lab')

        if cid == 'event-probability':
            field('event').select_option('complementA')
            value('70%')
            for i in range(4):
                field('weights', i).fill('0')
            value('定義不可')
            field('weights').fill('')
            expect(page.locator('.summary-result')).to_contain_text('入力欄を確認')
        elif cid == 'conditional-probability':
            field('example').select_option('noA')
            value('定義不可')
        elif cid == 'event-independence':
            field('example').select_option('equal')
            value('独立')
            field('example').select_option('noA')
            value('独立')
        elif cid == 'bayes-theorem':
            field('example').select_option('noB')
            value('定義不可')
        elif cid == 'random-variable':
            field('selected').select_option('1')
            value('2円')
            field('values', 1).fill('3')
            value('3円')
        elif cid == 'discrete-distribution':
            expect(page.locator('.summary-table')).to_contain_text('3/4')
            field('values', 1).fill('3')
            value('3種類')
        elif cid == 'expectation':
            field('weights', 0).fill('3')
            value('1円')
        elif cid == 'distribution-variance':
            field('example').select_option('constant')
            value('0円²')
            tab('worked')
            expect(page.locator('#worked')).to_contain_text('4分')
        fits()

    page.goto(BASE + '#expectation/lab')
    value('1円')
    page.locator('#links .related a[href="#weighted-mean"]').click()
    tab('lab')
    value('70個')
    page.locator('#backMap').click()
    tab('lab')
    value('1円')
    page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url.endswith('#map/probability')

    page.goto(BASE)
    page.locator('[data-view=sky]').click()
    page.fill('#search', '損益の期待値を求めるとき、加重平均の重みには何を置く？')
    page.locator('#list a[href="#expectation/PC7"]').click()
    expect(page.locator('#prop-PC7')).to_be_visible()
    page.locator('#close').click()
    expect(page.locator('#list a[href="#expectation/PC7"]')).to_be_focused()
    fits()
    print(f'{width}px: 8 lessons × 6 tabs; map, search, probabilities, conditions, moments and return', flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(320, 700), (390, 844), (1024, 768), (1363, 936)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        check(page, width)
        page.close()
    browser.close()
