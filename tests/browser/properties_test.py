"""Phase 2.8 acceptance checks. Set ATLAS_URL to test the release alias."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.getenv("ATLAS_URL", (Path(__file__).resolve().parents[2]/"public/index.html").as_uri())

def inspect(t, width):
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.goto(URL+'#map/forecasting', timeout=60000)
    t.set_default_timeout(6000)
    t.wait_for_selector(".node")
    def tab(k):
        t.click('[data-tab="'+k+'"]')
    def close():
        t.click("#close")
        t.wait_for_selector("#panel", state="hidden")
    def enter(k):
        t.click('#sky a[href="#'+k+'"]')
        t.wait_for_selector("#close")
        tab('lab')
    def expand(id):
        b = t.locator("#prop-"+id+" .prop-title")
        if b.get_attribute("aria-expanded")=="false":
            b.click()
    def fit():
        t.evaluate("document.fonts.ready")
        bad = t.evaluate("""[...document.querySelectorAll(
        '#world,#scroll,.eq,#panel,.rates,.box,.calc,.dock,#map,.pair-case,.property,.related,table,.mini,.prop-title,.exercise'
        )].filter(e=>e.clientWidth && e.scrollWidth-e.clientWidth>2).map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth,e.querySelector('annotation')?.textContent])""")
        assert not bad, (width,t.url,bad)
    assert t.locator(".node").count()==6 and t.is_hidden("#panel")
    for i,count in enumerate([3,1,2,2]):
        b=t.locator("footer button").nth(i)
        assert b.bounding_box()["height"]>=44
        if width<600:
            b.tap()
        else:
            b.press("Enter")
        assert t.locator(".edge.match").count()==count
        fit()
        if count>1:
            link=t.get_attribute("#connection a","href")
            t.click("#connection .next")
            assert link!=t.get_attribute("#connection a","href")
        b.click()
        assert t.is_hidden("#connection")
    t.click("footer .line2")
    top=t.eval_on_selector("#world","e=>e.scrollTop")
    t.click("#connection a")
    t.wait_for_selector("#body-A3")
    assert t.evaluate("document.activeElement.dataset.toggle")=="A3"
    t.press("#prop-A3 .kind","Space")
    assert "Corollary" in t.inner_text("#term")
    t.keyboard.press("Escape")
    assert t.is_hidden("#gloss") and t.is_visible("#panel")
    assert t.evaluate("document.activeElement.dataset.kind")=="A3"
    t.keyboard.press("Escape")
    t.wait_for_selector("#panel",state="hidden")
    assert abs(t.eval_on_selector("#world","e=>e.scrollTop")-top)<=2
    t.click("footer .line2")
    t.click("#questions")
    assert t.locator('#list a[href*="/"]').count()==8
    t.click("#graph")
    enter("error")
    t.click("#edit summary")
    field='[aria-label="商品Bの実績"]'
    for original,test,expected in [(1000,"shift",1010),(9989,"shift",9999),(9990,"shift",9990),(999,"ten",9990),(1000,"ten",1000)]:
        tab("lab")
        t.fill(field,str(original))
        tab("proof")
        id="E2" if test=="shift" else "E3"
        expand(id)
        target="#prop-"+id+" [data-try="+test+"]"
        t.locator(target).scroll_into_view_if_needed()
        y=t.eval_on_selector("#scroll","e=>e.scrollTop")
        t.click(target)
        assert t.input_value(field)==str(expected)
        assert ("上限" in t.inner_text("#message"))==(expected==original)
        t.click("#returnLab .back-study")
        assert t.input_value(field)==str(original)
        assert t.eval_on_selector(target,"e=>document.activeElement===e")
        assert abs(t.eval_on_selector("#scroll","e=>e.scrollTop")-y)<=2
    tab("lab")
    t.click("#reset")
    close()
    enter("mape")
    t.click("#chart summary")
    t.click('#chart details [data-item="1"] button')
    t.press("#move input","ArrowRight")
    assert t.locator("#chart details[open]").count()==1
    assert t.locator('#chart .rate-compare tr.lit').evaluate_all("rows=>rows.map(r=>r.dataset.item)")==["1"]
    assert "45 %" in t.inner_text("#value") and "14 %" in t.inner_text("#chart details")
    close()
    enter("wape")
    tab("proof")
    expand("W4")
    t.click("#prop-W4 [data-try=実績ゼロ]")
    assert "21.43" in t.inner_text("#value")
    assert "14.29" in t.inner_text("#chart") and "実績構成比" in t.inner_text("#chart")
    t.select_option("#example",label="ともにゼロ")
    assert "7.14" in t.inner_text("#value")
    t.select_option("#example",label="全てゼロ実績")
    assert t.inner_text("#value")=="定義不可"
    t.click("#returnLab .back-study")
    tab("use")
    t.get_by_text("別の予測を比較する", exact=True).click()
    value=t.input_value(field)
    table=t.locator(".pair-case [role=status]")
    assert all(x in table.inner_text() for x in ["15%","22.5%","19.09%","8.18%"])
    t.fill('[aria-label="Model Xの商品Bの予測"]',"100")
    assert "0.91%" in table.inner_text()
    t.click("[data-reset-model]")
    assert "19.09%" in table.inner_text() and t.input_value(field)==value
    close()
    enter("mae")
    tab("proof")
    assert t.locator(".derive[open]").count()==0
    t.click("#prop-A2 summary")
    t.press(".mini input","Home")
    assert "分散 0 個²" in t.inner_text("#prop-A2")
    t.press(".mini input","End")
    assert all(v in t.inner_text("#prop-A2") for v in ["17.32","200 個²","600 個²"])
    t.click("#prop-A2 [data-try=符号を反転]")
    t.click("#switchSign")
    t.click("#delta summary")
    assert "88.89" in t.inner_text("#delta") and "3.33" in t.inner_text("#delta")
    t.click("#returnBottom")
    assert t.is_visible("#prop-A2 details[open]")
    tab("quiz")
    t.locator(".exercise").last.locator("button").nth(1).click()
    t.click("#quiz .explain")
    t.click("#quiz [data-property=A3]")
    assert t.is_visible("#body-A3")
    close()
    labels=set()
    entries=0
    for k in ["error","me","mae","rmse","mape","wape"]:
        enter(k)
        tab("proof")
        for badge in t.locator(".kind").all():
            label=badge.locator("span").inner_text()
            if label not in labels:
                badge.click()
                assert label in t.inner_text("#term")
                t.click("#gloss button")
                labels.add(label)
        t.evaluate("""()=>{document.querySelectorAll('.prop-title[aria-expanded=false]').forEach(b=>b.click())
            document.querySelectorAll('.derive').forEach(e=>e.open=true)}""")
        entries+=t.locator(".derive[open]").count()
        assert not t.locator(".katex-error").count()
        fit()
        tab("use")
        fit()
        tab("lab")
        t.evaluate('''()=>{document.querySelectorAll("#edit input").forEach((el,i)=>{
            el.value=[9999,0,9998,0,1,9999][i];el.dispatchEvent(new Event("input"))})}''')
        tab("worked")
        fit()
        close()
    assert len(labels)==7 and entries==29,(labels,entries)
    assert not errors,errors
    print(width, "OK", entries, "property views, 7 labels, 8 paths, data and navigation",flush=True)

with sync_playwright() as p:
    proxy=os.environ.get("HTTPS_PROXY") if URL.startswith("https:") else None
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),proxy={"server":proxy} if proxy else None)
    for w,h in [(320,640),(390,844),(1024,768),(1363,936)]:
        t=browser.new_page(viewport={"width":w,"height":h},has_touch=w<600,locale="ja-JP")
        inspect(t,w)
        t.close()
    browser.close()
