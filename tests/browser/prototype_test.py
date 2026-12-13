"""Focused Phase 3.1 checks. Reuse Phase 3.0 for unchanged numerical workflows."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = os.getenv("ATLAS_URL", (Path(__file__).resolve().parents[2] / "public/index.html").as_uri())

def inspect(page, width):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url+'#map/forecasting', timeout=60000)
    page.set_default_timeout(4800)
    page.wait_for_selector(".node")
    def click(selector):
        (page.tap if width < 600 else page.click)(selector)
    def close():
        click("#close")
        page.wait_for_selector("#panel", state="hidden")
    def fit():
        page.evaluate("document.fonts.ready")
        bad = page.evaluate("""[...document.querySelectorAll(
            '#world,#map,footer,#connection,#panel,#scroll,.statement,.eq,.pair-case,table,.model-actions,.box'
        )].filter(el=>el.clientWidth && el.scrollWidth-el.clientWidth>2)
        .map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth,el.closest('section')?.id])""")
        assert not bad, (width, page.url, bad)
    assert page.locator("footer button").all_text_contents() == ["定義","導出","比較","応用"]
    click("footer .line2")
    assert page.locator(".edge.match").count() == 2
    assert "RMSE" in page.inner_text("#connection h3")
    fit()
    click("#connection a")
    page.wait_for_selector("#body-A3")
    assert page.locator(".edge:not(.dim)").count() == 5
    close()
    assert page.is_visible("#connection")
    click("#connection .next")
    assert page.get_attribute("#connection a","href") == "#me/M3"
    click("#questions")
    assert page.locator('#list a[href*="/"]').count() == 8
    click("#graph")
    click('#sky a[href="#mape"]')
    click('[data-tab="use"]')
    assert page.locator(".actuals td").all_text_contents()==["10","100"]
    assert page.locator(".ranking tbody th").all_text_contents()==["Model X","Model Y"]
    assert page.locator(".best").all_text_contents()==["15%","8.18%"]
    click("[data-toggle-model]")
    assert page.locator(".ranking tbody tr").last.locator("td").all_text_contents()==["13 個","15.5%","11.82%"]
    a='[aria-label="Model Zの商品Aの予測"]'
    b='[aria-label="Model Zの商品Bの予測"]'
    page.fill(a,"9999")
    page.fill(b,"9999")
    fit()
    page.fill(a,"-1")
    assert not page.is_visible(".ranking")
    page.fill(a,"10")
    page.fill(b,"100")
    assert page.locator(".best").all_text_contents()==["0%","0%"]
    click('#use a[href="#wape/use"]')
    assert page.input_value(a)=="10" and page.input_value(b)=="100"
    page.fill(a,"11")
    page.fill(b,"120")
    assert "同点" in page.inner_text(".pair-case")
    click("[data-reset-model]")
    assert page.is_hidden(a) and page.locator(".ranking tbody tr").count()==2
    fit()
    close()
    kinds=set()
    cards=0
    for k in ("error","me","mae","rmse","mape","wape"):
        click(f'#sky a[href="#{k}"]')
        fit()
        click('[data-tab="proof"]')
        page.evaluate("""()=>document.querySelectorAll('.prop-title[aria-expanded=false]').forEach(x=>x.click())""")
        seen=page.locator(".property").evaluate_all("""cards=>cards.map(card=>{
          const box=card.querySelector('.statement')
          const valid=box.querySelector('h3 + div > .claim:first-child') && !box.querySelector('details,.mini,.actions,.observation') && card.querySelector(':scope > .support .derive:not([open])')
          return valid && box.dataset.kindName
        })""")
        assert all(seen), (k, seen)
        kinds.update(seen)
        cards+=len(seen)
        if k=="mae":
            assert "分散の和" in page.inner_text("#prop-A2 .claim")
            assert "ずれの大きさが全て同じときだけ" in page.inner_text("#prop-A3 .claim")
            click("#prop-A2 .consequence")
            assert page.url.endswith("/A3")
        page.evaluate("()=>document.querySelectorAll('.derive').forEach(el=>el.open=true)")
        assert not page.locator(".katex-error").count()
        fit()
        close()
    assert len(kinds)==7 and cards==29 and not errors, (kinds,cards,errors)
    print(width,"7 kinds / 29 statements, models, map, overflow OK", flush=True)

with sync_playwright() as p:
    proxy=os.getenv('HTTPS_PROXY') if url.startswith('https:') else None
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),proxy={'server':proxy} if proxy else None)
    for w,h in [(320,640),(390,844),(1024,768),(1363,960)]:
        page=browser.new_page(locale="ja-JP",has_touch=w<600,viewport={"width":w,"height":h})
        inspect(page,w)
        page.close()
    browser.close()
