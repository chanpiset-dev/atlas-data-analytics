"""Phase 3.5. Only the overview, search, map and drawer transitions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = (Path(__file__).resolve().parents[2] / 'public/index.html').as_uri()
routes = ['mae/A4','rmse/R4','mae/A2','rmse/R2','error/E1','me/M1','mape/P1','wape/W1']


def check(t, width):
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.set_default_timeout(3500)
    click = t.tap if width < 600 else t.click

    def fits():
        bad = t.evaluate("""[world, map, ...document.querySelectorAll('#directory,#list,#panel,#path-picker')]
           .filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+1)
           .map(x=>[x.id,x.clientWidth,x.scrollWidth])""")
        assert not bad and not errors, (width, t.url, bad, errors)

    def closed():
        t.wait_for_selector('#panel',state='hidden')
        fits()

    t.goto(base)
    t.evaluate('document.fonts.ready')
    fits()
    endpoints = t.locator('.constellations a.index-entry')
    assert endpoints.count() == 2
    fields = t.locator('.constellations .domain [data-map]')
    field_ids = fields.evaluate_all("els=>els.map(e=>e.dataset.map)")
    assert {'forecasting', 'descriptive', 'aggregation', 'distribution'} <= set(field_ids)
    by_domain = t.locator('#directory .domain a.index-entry').evaluate_all("els=>els.map(e=>e.hash)")
    assert len(by_domain) == len(set(by_domain)) and len(by_domain) >= 16
    assert t.locator('#path-picker [data-path]').count() >= len(routes)
    for box in endpoints.evaluate_all("els=>els.map(e=>e.getBoundingClientRect().toJSON())"):
        assert min(box['width'], box['height']) >= 44
    first = '.constellations a[href="#mae"]'
    click(first)
    assert t.inner_text('#value') == '6.67 個',t.inner_text('#value')
    click('#edit summary')
    t.locator('#edit input').first.fill('23')
    t.select_option('#axis','auto')
    t.keyboard.press('Escape')
    closed()
    assert t.locator(first + ':focus').count()
    click('#cross button')
    fits()
    t.keyboard.press('Escape')
    t.wait_for_selector('#path-picker',state='hidden')
    for i in (range(7,-1,-1) if width == 1363 else [2,0]):
        click('#cross button')
        click('[data-path="'+str(i)+'"]')
        assert t.locator('.constellations .chosen').count() == 2
        assert t.get_attribute('#cross a','href') == '#'+routes[i]
    click('#cross a')
    assert t.url.endswith('#mae/A4')
    click('#prop-A4 [data-copy]')
    assert t.inner_text('#series .readout') == '40 個'
    assert t.locator('.series-fields input').first.input_value() == '23'
    click('#backMap')
    assert t.url.endswith('#mae/A4')
    click('[data-tab=lab]')
    assert t.locator('#edit input').first.input_value() == '23' and t.input_value('#axis') == 'auto'
    click('#close')
    closed()
    assert t.locator('#cross a:focus').count()
    click('[data-view=list]')
    fits()
    dest = '.index-entry[href="#variance"]'
    t.locator(dest).scroll_into_view_if_needed()
    pos = t.evaluate('world.scrollTop')
    click(dest)
    t.go_back()
    closed()
    assert t.is_visible(dest) and abs(pos-t.evaluate('world.scrollTop')) <= 1
    print(width, 'drawers, routes, data, focus, list restore OK',flush=True)
    for term, first in [('平均','#mean'),('ＭＡＥ','#mae'),('真ん中','#median'),('等しい',None)]:
        t.fill('#search',term)
        hrefs = t.locator('#list a').evaluate_all('xs=>xs.map(a=>a.hash)')
        assert len(hrefs)==len(set(hrefs)),hrefs
        assert (hrefs[0]==first if first else '#mae/A3' in hrefs),hrefs
    t.fill('#search','<q>')
    assert '該当なし' in t.inner_text('#list')
    t.fill('#search','中央値')
    t.press('#search','Enter')
    t.wait_for_selector('#series .readout')
    t.keyboard.press('Escape')
    closed()
    assert t.input_value('#search')=='中央値' and t.locator('#search:focus').count()
    t.press('#search','Escape')
    assert t.is_visible('#directory')
    click('[data-view=sky]')
    click('.constellations [data-map=forecasting]')
    assert t.url.endswith('#map/forecasting') and t.locator('.node').count()==6
    fits()
    t.select_option('#field','descriptive')
    assert t.locator('.node').count()==3
    click('.node[href="#mean"]')
    click('#close')
    closed()
    assert t.url.endswith('#map/descriptive')
    t.fill('#search','ＭＡＥ')
    click('#list a[href="#mae"]')
    t.go_back()
    closed()
    assert t.input_value('#search')=='ＭＡＥ' and t.input_value('#field')=='descriptive'
    click('#themes a')
    endpoints.first.wait_for()
    assert t.url == base, t.url
    click('.constellations [data-map=descriptive]')
    t.go_back()
    endpoints.first.wait_for()
    fits()
    t.goto('about:blank')
    t.goto(base+'#mae/A2')
    t.wait_for_selector('#prop-A2 input')
    click('#close')
    closed()
    assert t.url.endswith('#map/forecasting')
    click('#themes a')
    endpoints.first.wait_for()
    fits()
    print(width, 'search, hierarchy, back, deep link OK',flush=True)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w,h in [(320,700),(390,844),(1024,768),(1363,936)]:
        t = b.new_page(viewport={'width':w,'height':h},has_touch=w<600,locale='ja-JP')
        check(t,w)
        t.close()
    b.close()
