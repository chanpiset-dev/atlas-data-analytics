from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 for w,h in [(1363,936),(320,640),(390,844),(1024,768)]:
  t=b.new_page(viewport={'width':w,'height':h})
  t.set_default_timeout(5000)
  errors=[]
  t.on('pageerror',lambda err:errors.append(str(err)))
  url=(Path(__file__).resolve().parents[2]/'public/index.html').as_uri()
  t.goto(url+'#map/forecasting')
  def enter(k):
   t.click('#sky a[href="#'+k+'"]');t.wait_for_selector('#close');tab('lab')
  def lab(s):t.select_option('#example',label=s)
  def read(s):return t.inner_text(s)
  def tab(k):t.click('[data-tab="'+k+'"]')
  def hidden():t.wait_for_selector('#panel',state='hidden')
  def widths():return t.locator('.rmse .meter i').evaluate_all('els=>els.map(e=>e.getBoundingClientRect().width)')
  hidden()
  assert t.locator('.node').count()==6
  assert t.evaluate('document.body.scrollWidth <= innerWidth')
  enter('rmse')
  lab('完全予測')
  assert '最大の辺 0 個' in read('#chart')
  t.click('#reset')
  edge_before=widths()
  t.press('#move input','End')
  assert widths()[3]==edge_before[1]
  t.click('#reset');t.click('#scale')
  dims=widths()
  assert abs(dims[1]/dims[0]-10)<.04,dims
  print(w,'scale',dims,flush=True)
  t.keyboard.press('Escape');hidden();enter('rmse');assert '81.65' in read('#value')
  tab('proof');t.click('#prop-R2 [data-try=誤差を配分]');t.press('#spread input','End')
  assert 'MAE 10 個' in read('#delta') and '17.32' in read('#delta')

  t.go_back();hidden()
  t.go_forward();t.wait_for_selector('#close');assert '17.32' in read('#value')
  t.click('#close');hidden()
  enter('mape');lab('実績ゼロ');assert read('#value')=='定義不可'
  t.click('#chart summary');assert '21.43' in read('#chart')
  t.click('#edit summary');t.fill('[aria-label="商品Bの実績"]','-1');assert '停止' in read('#message')
  t.fill('[aria-label="商品Bの実績"]','40');lab('相殺')
  t.click('#liveWorked');t.click('#worked button[data-item="1"]')
  assert t.locator('#edit tr.lit').get_attribute('data-item')=='1'
  assert t.locator('#chart tr.lit').first.get_attribute('data-item')=='1'
  t.click('#close');hidden()
  t.fill('#search','大外れ');t.press('#search','Enter');t.wait_for_selector('#close')
  assert 'RMSE' in read('#title')
  t.click('#close');hidden()
  assert t.input_value('#search')=='大外れ'
  t.click('#graph')
  for k in ['error','me','mae','rmse','mape','wape']:
   enter(k)
   for pane in ('lab','definition','worked','proof','use','quiz'):
    tab(pane)
    assert not t.locator('.katex-error').count()
    assert t.evaluate("[...document.querySelectorAll('#scroll,.eq,#panel,.rates,.box,.calc,.dock')].every(el=>!el.clientWidth || el.scrollWidth-el.clientWidth<=2)"),(w,k,pane)
    if pane in ('definition','worked','proof'):
     assert t.locator('#'+pane+' .katex-html').count()
   assert t.locator('.exercise').count()==(2 if k=='mae' else 3)
   for question in t.locator('.exercise').all():
    answers=[]
    for btn in question.locator(':scope > button').all():
     btn.click()
     answers.append(question.locator('[role]').inner_text().startswith('○ 正解'))
    assert sum(answers)==1
   t.click('#close');hidden()
  assert not errors,errors
  t.close()
  t=b.new_page(viewport={'width':w,'height':h});t.set_default_timeout(2600)
  t.goto(url+'#mape');t.wait_for_selector('#close');tab('proof')
  t.click('#prop-P2 .prop-title');t.click('#prop-P2 [data-try="ten"]');assert '41.67 % → 41.67 %' in read('#delta')
  t.go_back();hidden();t.close()
  print(w,'pass',flush=True)
