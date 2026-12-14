"""Compare the three opt-in introductory screens with the standard Atlas entry."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = Path(__file__).resolve().parents[2].joinpath('public/index.html').as_uri()
CASES = {
    'central-limit-theorem': ('標本サイズ', '標準化した標本平均', '分布'),
    'weighted-mean': ('70個', '50個', '商品Cの重み'),
    'mae': ('平均0個', '6.7個', '商品Aの予測'),
}

WORKED_RESULT = {
    'central-limit-theorem': '97.7',
    'weighted-mean': '5.5日',
    'mae': 'MAEは3個',
}
APPLICATION = {
    'central-limit-theorem': '推定の精度を伝える区間',
    'weighted-mean': '何を同じ重さで数えるか',
    'mae': 'どの方法を使うか判断',
}


def check_experiment(page, key):
    if key == 'central-limit-theorem':
        slider = page.get_by_role('slider', name='標本サイズ')
        graph = page.locator('.entry-mean-plot svg')
        legend = page.locator('.entry-mean-plot .plot-legend')
        expect(legend).to_contain_text('標準正規分布の密度')
        assert legend.bounding_box()['y'] < graph.bounding_box()['y']
        expect(slider).to_be_in_viewport(ratio=1)
        expect(graph).to_be_in_viewport(ratio=1)
        control = slider.bounding_box()
        assert 0 < graph.bounding_box()['y'] - control['y'] - control['height'] < 160
        bar = graph.locator('rect.density-bar').nth(9)
        old_height = bar.get_attribute('height')
        slider.fill('64')
        expect(page.locator('.sample-slider output')).to_have_text('64')
        assert bar.get_attribute('height') != old_height
    elif key == 'weighted-mean':
        weight = page.get_by_role('spinbutton', name='重みC', exact=True)
        expect(weight).to_be_in_viewport(ratio=1)
        expect(page.get_by_role('spinbutton')).to_have_count(1)
        value = page.locator('#series .readout')
        expect(value).to_have_text('70個')
        weight.fill('1')
        expect(value).to_have_text('50個')
        page.get_by_text('実績とほかの重みを編集').click()
        expect(page.get_by_role('spinbutton')).to_have_count(6)
    else:
        forecast = page.locator('#move input')
        expect(forecast).to_be_in_viewport(ratio=1)
        forecast.fill('10')
        expect(page.locator('#value')).to_have_text('3.33 個')


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1363):
        page = browser.new_page(viewport={'width': width, 'height': 844}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        tabs = page.locator('#tabs button')
        for key, anchors in CASES.items():
            page.goto(f'{BASE}#{key}')
            expect(page.locator('#lab')).to_be_visible()
            expect(page.locator('.entry-intro')).to_have_count(0)
            expect(tabs.first).to_have_attribute('data-tab', 'lab')

            page.goto(f'{BASE}?intro=1#{key}')
            intro = page.locator('.entry-intro')
            expect(intro).to_be_visible()
            expect(tabs.nth(0)).to_have_attribute('data-tab', 'definition')
            expect(tabs.nth(1)).to_have_attribute('data-tab', 'lab')
            assert tabs.nth(0).bounding_box()['x'] < tabs.nth(1).bounding_box()['x']
            expect(page.locator('#lab')).to_be_hidden()
            comparison = page.locator('.entry-comparison')
            expect(comparison).not_to_have_attribute('open', '')
            expect(comparison.get_by_role('figure').first).to_be_hidden()
            comparison.locator('summary').click()
            expect(comparison.get_by_role('figure').first).to_be_visible()
            if key == 'central-limit-theorem':
                expect(comparison.locator('rect.density-bar')).to_have_count(50)
                expect(comparison.locator('polyline.reference')).to_have_count(2)
                expect(comparison.locator('.plot-legend')).to_contain_text('標本平均のヒストグラム')
            assert all(term in (intro.inner_text() + comparison.inner_text()) for term in anchors)
            comparison.locator('summary').click()
            page.locator('#scroll').evaluate('e => e.scrollTop = 0')
            expect(page.locator('#definition .eq').last).to_be_visible()
            if key == 'central-limit-theorem':
                formulas = page.locator('#definition .eq annotation').all_text_contents()
                assert r'\xrightarrow' in formulas[0]
                assert r'\Phi(z)' in formulas[1]
            assert intro.locator('input,select').count() == 0
            application = intro.get_by_role('button', name='応用を見る')
            expect(application).to_be_in_viewport()
            assert page.locator('#scroll').evaluate('e => e.scrollWidth - e.clientWidth <= 2')

            application.tap() if width < 500 else application.click()
            expect(page.locator('#use')).to_be_visible()
            expect(page.locator('#use > p').first).to_contain_text(APPLICATION[key])
            expect(page.locator('#tabs [data-tab=use]')).to_be_focused()
            page.reload()
            expect(page.locator('#use')).to_be_visible()

            page.locator('#tabs [data-tab=definition]').click()
            experiment = intro.get_by_role('button', name='実験で確かめる')
            experiment.tap() if width < 500 else experiment.click()
            expect(page.locator('#lab')).to_be_visible()
            expect(page.locator('#tabs [data-tab=lab]')).to_be_focused()
            check_experiment(page, key)
            tabs.nth(2).click()
            expect(page.locator('#worked')).to_contain_text(WORKED_RESULT[key])
            expect(page.locator('#series')).to_be_hidden()
            expect(page.locator('#experiment')).to_be_hidden()
            expect(page.locator('#worked :is(input, select, .learning-figure)')).to_have_count(0)
            tabs.nth(1).click()
            expect(page.locator('#lab')).to_be_visible()
            page.reload()
            expect(page.locator('#lab')).to_be_visible()

        page.evaluate("location.hash = '#median'")
        expect(tabs.first).to_have_attribute('data-tab', 'lab')
        expect(page.locator('#lab')).to_be_visible()
        expect(page.locator('.entry-intro')).to_have_count(0)
        assert not errors, (width, errors)
        print(f'{width}px: 3 comparisons, both paths, reload, unrelated lesson, layout', flush=True)
        page.close()
    browser.close()
