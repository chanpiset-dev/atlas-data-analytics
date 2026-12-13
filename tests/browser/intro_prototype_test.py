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

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1363):
        page = browser.new_page(viewport={'width': width, 'height': 844})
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
            expect(intro.get_by_role('figure')).to_be_visible()
            expect(page.locator('#definition .eq').last).to_be_visible()
            assert intro.locator('input,select').count() == 0
            assert all(term in intro.inner_text() for term in anchors)
            application = intro.get_by_role('button', name='応用を見る')
            expect(application).to_be_in_viewport()
            assert page.locator('#scroll').evaluate('e => e.scrollWidth - e.clientWidth <= 2')

            application.click()
            expect(page.locator('#use')).to_be_visible()
            expect(page.locator('#tabs [data-tab=use]')).to_be_focused()
            page.reload()
            expect(page.locator('#use')).to_be_visible()

            page.locator('#tabs [data-tab=definition]').click()
            intro.get_by_role('button', name='実験で確かめる').click()
            expect(page.locator('#lab')).to_be_visible()
            expect(page.locator('#tabs [data-tab=lab]')).to_be_focused()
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
