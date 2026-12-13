"""Verify the 39 application pages and the new constellation and visual entry points."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = Path(__file__).resolve().parents[2].joinpath('public/index.html').as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1024, 1363):
        page = browser.new_page(viewport={'width': width, 'height': 844})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(BASE)
        expect(page.locator('.home-orbit .orbit-root')).to_have_text('データ分析')
        expect(page.locator('.home-orbit .orbit-node')).to_have_count(7)
        assert page.locator('#cross').count() == 0
        for selector in ('.home-orbit .orbit-node', '.home-orbit .orbit-root'):
            for node in page.locator(selector).all():
                box = node.bounding_box()
                assert box['width'] >= 44 and box['x'] >= 0 and box['x'] + box['width'] <= width + 1, (width, box)
        page.locator('.home-orbit [data-map=sampling]').click()
        page.locator('#sky [href="#covariance"]').click()
        page.locator('#see-related').click()
        stars = page.locator('.concept-orbit .orbit-node')
        expect(stars.first).to_be_focused()
        page.locator('.concept-orbit [href="#pearson-correlation"]').click()
        expect(page.locator('#title')).to_contain_text('ピアソン相関')
        expect(page.locator('.learning-figure').first).to_be_visible()
        assert not page.locator('#series [type=number]').count()
        page.goto(BASE + '#central-limit-theorem/SC7')
        expect(page.locator('#prop-SC7 .statement .eq .katex')).to_be_visible()
        if width in (390, 1363):
            page.goto(BASE)
            ids = page.locator('#directory .index-entry').evaluate_all('els => els.map(a => a.hash)')
            assert len(ids) == len(set(ids)) == 39
            for cid in ids:
                page.goto(BASE + cid + '/use')
                expect(page.locator('#use h4').filter(has_text='判断にどう使うか')).to_be_visible()
                texts = page.locator('#use > p').all_text_contents()
                assert len(texts) >= 4 and all(texts), (cid, len(texts), texts)
                assert page.locator('.katex-error').count() == 0, cid
            page.goto(BASE + '#covariance/use')
            assert page.locator('#use .katex').count() >= 5
        assert not errors, (width, errors)
        print(width, 'constellations, direct routes, typesetting and applications checked', flush=True)
        page.close()
    browser.close()
