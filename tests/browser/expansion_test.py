"""Phase 3.3. Changed paths only. Run after npm run build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base=(Path(__file__).resolve().parents[2]/"public/index.html").as_uri()

def check(t,w):
    t.set_default_timeout(3200)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto(base+'#map/forecasting')
    click=t.tap if w<600 else t.click
    def tab(key):
        click('[data-tab="'+key+'"]')
    def close():
        click('#close')
        t.wait_for_selector('#panel',state='hidden')
    def enter(k):
        click('#sky a[href="#'+k+'"]')
    def read():
        return t.inner_text('#series .readout')
    def fields():
        return t.locator('.series-fields input').evaluate_all('xs=>xs.map(x=>+x.value)')
    def fits():
        t.evaluate('document.fonts.ready')
        bad=t.evaluate("""[...document.querySelectorAll('#world,#map,#sky,#panel,#scroll,#series,.box,.statement,.eq,.series-fields,.ordered,.term')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className||x.id,x.scrollWidth-x.clientWidth])""")
        assert not bad,(w,t.url,bad)
        assert not t.locator('.katex-error').count()
    assert t.locator('.node').count()==6
    t.select_option('#field','descriptive')
    assert t.locator('.node').count()==3 and t.locator('.edge').count()==3
    fits()
    click('footer .line2')
    click('#connection a')
    assert t.url.endswith('#median/D1')
    close()
    assert t.is_visible('#connection')
    click('#connection button')
    for k,v,answer in [('mean','50 個',1),('median','40 個',1),('variance','200 個²',0)]:
        enter(k)
        assert read()==v,(w,k,read())
        fits()
        if k=='mean':
            t.fill('.series-fields label:last-child input','160')
            assert read()=='70 個'
            tab('worked')
            assert '70個' in t.inner_text('#worked')
            click('.sum-line button:last-child')
            assert t.locator('.point.lit').get_attribute('data-row')=='2'
        elif k=='median':
            t.fill('.series-fields label:last-child input','0')
            assert read()=='10 個' and t.locator('.point').first.get_attribute('data-row')=='2'
            t.select_option('#series select','even')
            assert read()=='50 個' and t.locator('.central.dot').count()==2
            t.press('.median-trial input','Home')
            assert '最小値より大きい' in t.inner_text('.median-trial')
            t.locator('.median-trial input').evaluate("e=>{e.value=40;e.dispatchEvent(new Event('input'))}")
            assert '110個。最小' in t.inner_text('.median-trial')
            tab('worked')
            assert '50個' in t.inner_text('#worked')
        else:
            bounds=t.evaluate("""()=>{let mid=e=>{let r=e.getBoundingClientRect();return r.x+r.width/2};let axis=[...document.querySelectorAll('.axis-labels span')].map(mid);let dots=[...document.querySelectorAll('.dot')].map(mid);return [axis,dots,[...document.querySelectorAll('.gap')].map(e=>e.getBoundingClientRect().width)]}""")
            axis,dots,gaps=bounds
            assert abs(axis[0]-dots[0])<1 and abs(axis[1]-dots[2])<1 and axis[1]>axis[0]+80, bounds
            assert abs(gaps[0]*2-gaps[2])<.1 and gaps[0]>0,bounds
            click('.add-ten')
            assert read()=='200 個²' and fields()==[10,10,40]
            click('#series .reset')
            t.press('.tune input','Home')
            assert read()=='0 個²' and fields()==[10,10,10]
            t.select_option('#series select','signed')
            tab('worked')
            assert '66.67個²' in t.inner_text('#worked')
            t.fill('.series-fields label:first-child input','')
            assert read()=='—' and not t.is_visible('#series figure')
            t.select_option('#series select','single')
            assert read()=='0 個²'
        fits()
        tab('definition')
        fits()
        tab('proof')
        t.evaluate("""()=>{document.querySelectorAll('.prop-title[aria-expanded=false]').forEach(el=>el.click());document.querySelectorAll('.derive').forEach(el=>el.open=true)}""")
        fits()
        tab('use')
        click('#use [data-series]')
        click('#returnLab .back-study')
        assert t.is_visible('#use')
        tab('quiz')
        buttons=t.locator('.exercise').first.locator('button')
        buttons.nth(1-answer).click()
        assert '× 不正解' in t.inner_text('#quiz')
        buttons.nth(answer).click()
        assert '○ 正解' in t.inner_text('#quiz')
        fits()
        close()
    print(w,'3 lessons × 6 tabs, scale, input, quiz OK',flush=True)
    t.select_option('#field','forecasting')
    t.fill('#search','中央値')
    click('#list a[href="#median"]')
    assert t.get_attribute('#map','data-theme')=='descriptive'
    t.keyboard.press('Escape')
    t.wait_for_selector('#panel',state='hidden')
    assert t.input_value('#search')=='中央値' and t.get_attribute('#map','data-theme')=='forecasting'
    click('#graph')
    enter('mae')
    click('#edit summary')
    t.locator('#edit input').first.fill('23')
    t.select_option('#axis','auto')
    click('#links a[data-copy][href="#median"]')
    assert fields()==[23,40,100]
    t.locator('.series-fields input').first.fill('99')
    click('#backMap')
    assert t.locator('#edit input').first.input_value()=='23' and t.input_value('#axis')=='auto'
    tab('proof')
    t.press('#prop-A2 input','ArrowLeft')
    click('#prop-A2 [data-copy]')
    assert fields()==[1,1,28] and read()=='162 個²'
    t.press('.tune input','Home')
    click('#backMap')
    assert t.input_value('#prop-A2 input')=='9'
    t.go_back()
    t.wait_for_selector('#panel',state='hidden')
    assert t.locator('.node').count()==6
    assert not errors,errors
    print(w,'cross-map copy/restore, search, Esc, history OK',flush=True)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w,h in [(320,700),(390,844),(1024,768),(1363,936)]:
        t=b.new_page(viewport={'width':w,'height':h},has_touch=w<600,locale='ja-JP')
        check(t,w)
        t.close()
    b.close()
