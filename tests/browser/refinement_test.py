"""Measure the rendered chart and exercise complete student journeys."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.getenv("ATLAS_URL", (Path(__file__).resolve().parents[2]/"public/index.html").as_uri())

def review(t, width):
    def tab(k):
        t.click('[data-tab="'+k+'"]')
    def close():
        t.click('#close')
        t.wait_for_selector('#panel',state='hidden')
    def enter(k):
        t.click('#sky a[href="#'+k+'"]')
        t.wait_for_selector('#panel')
        tab('lab')
    def edit(values):
        if not t.locator('#edit[open]').count():
            t.click('#edit summary')
        for i,v in enumerate(values):
            field=t.locator('#edit input').nth(i)
            if field.input_value()!=str(v):
                field.fill(str(v))
    def values():
        return t.locator("#edit input").evaluate_all("els=>els.map(e=>+e.value)")
    def dims(selector, key='width'):
        return t.locator(selector).evaluate_all("els=>els.map(e=>e.getBoundingClientRect()."+key+")")
    def same(items):
        assert len(items)>1 and max(items)-min(items)<=0.5,items
    enter('mae')
    t.click('#reset')
    edit([100,0,100,1,100,2])
    for control in ['#axis','#example']:
        assert dims(control,'height')[0]>=44
    bars=dims('.mae .meter:not(.old) i')
    edit([10,20,40,35,100,100])
    tab('proof')
    t.click('#prop-A2 [data-try=誤差を配分]')
    close()
    enter('rmse')
    original=[10,20,40,37,100,100]
    edit(original)
    tab('proof')
    t.click('#prop-R2 [data-try=符号を反転]')
    t.click('#returnLab .back-study')
    tab('lab')
    print(width, "bars", bars, "restored", values(),flush=True)
    assert values()==original
    assert bars[0]>bars[1]>bars[2]
    close()
    for k in ['mae','me','error']:
        enter(k)
        for upper in (10,100,1000):
            t.click('#reset')
            edit([upper,0,upper,1,upper,2])
            same(dims('.plot .meter','left'))
            same(dims('.plot .meter','right'))
            if k=='mae':
                same(dims('.plot .meter:not(.old) b','left'))
                strip=dims('.plot .meter:not(.old) i')
                for i,x in enumerate(strip):
                    assert abs(x-strip[0]*(upper-i)/upper)<.5,(upper,strip,values())
            if k=='error':
                same(dims('.plot .meter:not(.old) .actual'))
        close()

    for term,ids in [('ゼロ','P5 W4'),('実績0','P5 W4'),('0','P5 W4'),('小口','P1 W6'),('ばらつき','A2 R2'),('等しい','A3 R3 W5')]:
        t.fill('#search',term)
        hits=t.locator('#list a').evaluate_all('els=>els.map(x=>x.hash.split("/")[1])')
        assert set(ids.split())<=set(hits),(term,hits)
    t.click('#list a[href="#mae/A3"]')
    t.click('#prop-A3 summary')
    t.click('#prop-A3 [data-jump=A2]')
    assert t.url.endswith('#mae/A2')
    t.go_back()
    t.wait_for_selector('#panel',state='hidden')
    t.go_forward()
    t.wait_for_selector('#body-A2')
    assert t.url.endswith('#mae/A2')
    close()
    t.click('#graph')
    enter('mae')
    t.click('#reset')
    t.click('#liveWorked')
    t.evaluate("document.fonts.ready")
    for j in [3,6]:
        same(dims(f'#worked .calc .equals:nth-child({j})','left'))
    signs=t.locator('.calculation-chain .katex-html .mrel').evaluate_all(
        'xs=>xs.filter(x=>["=","≈"].includes(x.textContent)).map(x=>x.getBoundingClientRect().left)')
    assert len(signs)==4,signs
    same(signs)
    tab('use')
    t.get_by_text('別の予測を比較する', exact=True).click()
    assert t.inner_text('.cost-case').count('3,000')==2
    for _ in range(2):
        t.press('.cost-case input','ArrowRight')
    assert all(x in t.inner_text('.cost-case') for x in ['4,000','6,000','2,000'])
    tab('quiz')
    q=t.locator('.exercise').first
    q.locator('button').first.click()
    assert '× 不正解' in q.inner_text() and 'ヒント' in q.inner_text() and '合計8個' not in q.inner_text()
    q.locator('.retry').click()
    q.locator('button').nth(1).click()
    assert '○ 正解' in q.inner_text()
    q.locator('[data-try]').click()
    assert values()==[10,14,40,36,100,100] and '2.67' in t.inner_text('#worked')
    t.click('#returnLab .back-study')
    assert q.is_visible() and values()==[10,20,40,30,100,100]
    tab('lab')
    edit([9999,0,9999,0,9999,1])
    assert '0.0000111' in t.inner_text('#note')
    tab('proof')
    for level,score,var in [(0,'10','0'),(5,'12.25','50'),(10,'17.32','200')]:
        t.press('.mini input','Home')
        for _ in range(level):
            t.press('.mini input','ArrowRight')
        assert score in t.inner_text('.mini-result')
        t.click('#prop-A2 [data-try=誤差を配分]')
        assert values()==[40,30+level,40,30+level,40,30-2*level],values()
        assert 'RMSE '+score+' 個' in t.inner_text('#delta')
        if not t.locator('.lab-variance[open]').count():
            t.click('.lab-variance summary')
        assert '絶対誤差 '+var+' ／' in t.inner_text('#delta')
        t.click('#even')
        assert values()==[40,30]*3
        t.click('#returnLab .back-study')
        assert values()==[9999,0,9999,0,9999,1]
    t.click('#prop-A2 [data-try=誤差を配分]')
    t.go_back()
    t.wait_for_selector('#panel',state='hidden')
    t.go_forward()
    t.wait_for_selector('.plot.mae')
    edit(original)
    tab('proof')
    t.click('#prop-A2 [data-try=誤差を配分]')
    t.click('#returnLab .back-study')
    assert values()==original
    t.click('#prop-A2 [data-try=誤差を配分]')
    t.keyboard.press('Escape')
    t.wait_for_selector('#panel',state='hidden')
    enter('rmse')
    edit(original)
    tab('proof')
    for sign in [30,50]:
        if sign==50:
            t.click('.flip')
        t.click('#prop-R2 [data-try=符号を反転]')
        assert values()==[40,sign,40,30,40,30]
        assert ('3.33' in t.inner_text('#delta'))==(sign==50)
        t.click('#returnLab .back-study')
        assert values()==original
    t.click('#prop-R2 [data-try=符号を反転]')
    t.click('#links .related a[href="#mae"]')
    tab('lab')
    t.wait_for_selector('.plot.mae')
    edit(original)
    tab('proof')
    t.click('#prop-A2 [data-try=誤差を配分]')
    t.click('#returnLab .back-study')
    assert values()==original
    close()
    enter('mape')
    t.click('#reset')
    t.click('#liveWorked')
    if not t.locator('#worked details[open]').count():
        t.click('#worked summary')
    if not t.locator('.rate-compare[open]').count():
        t.click('.rate-compare summary')
    t.click('.rate-compare [data-item="1"] button')
    t.press('#move input','ArrowRight')
    assert t.locator('#worked details[open]').count()
    assert t.locator('.rate-compare[open] tr.lit').get_attribute('data-item')=='1'
    assert t.is_hidden('.prior table')
    assert all(x in t.inner_text('.totals') for x in ['+3.33','+0.67'])
    height=dims('#chart','height')[0]
    t.click('.prior summary')
    assert '41.67' in t.inner_text('.prior')
    tab('lab')
    t.select_option('#example',label='実績ゼロ')
    t.click('.rate-compare .zero-note summary')
    assert '20 ÷ 140 × 100 ≈ 14.29' in t.inner_text('.rate-compare .zero-note')
    tab('proof')
    t.click('#prop-P3 .prop-title')
    t.click('#prop-P3 [data-try=shift]')
    assert values()==[0,20,40,30,100,100]
    t.click('#shiftOnly')
    assert '73.33' in t.inner_text('#value') and not t.inner_text('#delta')
    t.click('#returnLab .back-study')
    tab('use')
    t.get_by_text("別の予測を比較する", exact=True).click()
    field='[aria-label="Model Xの商品Bの予測"]'
    t.fill(field,'100')
    t.click('#use a[href="#wape/use"]')
    assert t.url.endswith('#wape/use'),t.url
    assert t.input_value(field)=='100' and '0.91%' in t.inner_text('.pair-case')
    t.click('[data-reset-model]')
    t.click('#use a[href="#mape/use"]')
    assert t.url.endswith('#mape/use'),t.url
    assert t.input_value(field)=='120' and values()==[0,20,40,30,100,100]
    close()
    print(width, 'sign x',signs,'chart height',height,'journeys OK',flush=True)

with sync_playwright() as p:
    proxy=os.environ.get("HTTPS_PROXY") if URL.startswith("https:") else None
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),proxy={"server":proxy} if proxy else None)
    for w,h in [(390,844),(320,640),(1024,768),(1363,936)]:
        t=browser.new_page(locale='ja-JP',has_touch=w<600,viewport={'width':w,'height':h})
        errors=[]
        t.on("pageerror",lambda e: errors.append(str(e)))
        t.set_default_timeout(5000)
        t.goto(URL+'#map/forecasting',timeout=60000)
        review(t,w)
        assert not errors,errors
        t.close()
    browser.close()
