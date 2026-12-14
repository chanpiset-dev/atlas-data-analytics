"""Compare the opt-in introductory screens with the standard Atlas entry."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = Path(__file__).resolve().parents[2].joinpath('public/index.html').as_uri()
CASES = {
    'central-limit-theorem': ('標本サイズ', '標準化した標本平均', '分布'),
    'weighted-mean': ('70個', '50個', '商品Cの重み'),
    'mae': ('平均0個', '6.7個', '商品Aの予測'),
    'median': ('中央値', '55日', '3日'),
    'conditional-probability': ('条件付き確率', '分母', '約33%'),
    'chronological-split': ('訓練', '第5週末', '第7週末'),
}

WORKED_RESULT = {
    'central-limit-theorem': '2.3',
    'weighted-mean': '5.5日',
    'mae': 'MAEは3個',
    'median': '中央値は3.5日',
    'conditional-probability': '10件あたり約3件',
    'chronological-split': '評価に使います',
}
APPLICATION = {
    'central-limit-theorem': '判断に必要な精度から調査件数',
    'weighted-mean': '何を一票とするか',
    'mae': '1件あたりのずれを販売個数',
    'median': '通常の納品日数を伝える',
    'conditional-probability': '条件に合う対象だけ',
    'chronological-split': '予測する時点でそろっていた情報',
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
        play = page.get_by_role('button', name='再生', exact=True)
        pause = page.get_by_role('button', name='一時停止', exact=True)
        reset = page.get_by_role('button', name='最初に戻す', exact=True)
        for button in (play, pause, reset):
            expect(button).to_be_in_viewport(ratio=1)
            assert control['y'] < button.bounding_box()['y'] < graph.bounding_box()['y']
        bar = graph.locator('rect.density-bar').nth(9)
        old_height = bar.get_attribute('height')
        slider.fill('64')
        expect(page.locator('.sample-slider output')).to_have_text('64')
        assert bar.get_attribute('height') != old_height
        play.click()
        page.wait_for_function("Number(document.querySelector('.sample-slider input').value) > 64")
        pause.click()
        paused_at = slider.input_value()
        page.wait_for_timeout(300)
        expect(slider).to_have_value(paused_at)
        reset.click()
        expect(slider).to_have_value('1')
        expect(pause).to_be_disabled()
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
    elif key == 'mae':
        forecast = page.locator('#move input')
        expect(forecast).to_be_in_viewport(ratio=1)
        forecast.fill('10')
        expect(page.locator('#value')).to_have_text('3.33 個')

    elif key == 'median':
        slider = page.locator('#series .tune input')
        expect(slider).to_be_in_viewport(ratio=1)
        expect(slider).to_have_value('25')
        expect(page.locator('#series .readout')).to_have_text('3 日')
        slider.fill('55')
        expect(page.locator('#series .tune output')).to_have_text('55日')
        expect(page.locator('#series .readout')).to_have_text('3 日')
        expect(page.get_by_role('spinbutton')).to_have_count(0)
    elif key == 'conditional-probability':
        weight = page.get_by_role('spinbutton', name='遅延のみの重み', exact=True)
        expect(weight).to_be_in_viewport(ratio=1)
        expect(page.get_by_role('spinbutton')).to_have_count(1)
        expect(page.locator('#series .readout')).to_have_text('33.33%')
        weight.fill('40')
        expect(page.locator('#series .readout')).to_have_text('20%')
        page.get_by_text('例を切り替える').click()
        page.locator('#series .reset').click()
        expect(page.locator('#series .reset')).to_be_focused()
        expect(page.locator('#series .readout')).to_have_text('33.33%')
    else:
        origin = page.locator('#series select[data-field=origin]')
        expect(origin).to_be_in_viewport(ratio=1)
        expect(page.locator('#series .readout')).to_have_text('訓練6週・評価3週')
        expect(page.locator('#series tr').filter(has_text='第7週の販促計画')).to_contain_text('可能')
        origin.select_option('4')
        expect(page.locator('#series .readout')).to_have_text('訓練4週・評価5週')
        expect(page.locator('#series tr').filter(has_text='第7週の販促計画')).to_contain_text('不可')
        expect(page.locator('#series tr').filter(has_text='第7週の確定販売数')).to_contain_text('不可')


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
            assert all(term in (intro.inner_text() + comparison.inner_text()) for term in anchors), key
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
            expect(page.locator('#use').get_by_text(APPLICATION[key], exact=False).first).to_be_visible()
            if key == 'central-limit-theorem':
                expect(page.locator('#use h3')).to_have_text('調査に必要な件数を決める')
                expect(page.locator('#use')).to_contain_text('0.2〜2.6分')
                expect(page.locator('#use > p').first).to_contain_text('信頼区間はその推定の不確かさを示す範囲')
                expect(page.locator('#use')).to_contain_text('採用基準の1分をまたぎます')
                expect(page.locator('#use')).to_contain_text('1分未満の短縮幅も含まれるため、1分以上の改善を支持するには追加調査を検討')
            elif key == 'weighted-mean':
                expect(page.locator('#use h3')).to_have_text('全体の納期を見積もる')
                expect(page.locator('#use')).to_contain_text('全体平均は5.5日')
                expect(page.locator('#use')).to_contain_text('B社から')
            elif key == 'mae':
                expect(page.locator('#use h3')).to_have_text('予測方法を選ぶ')
                expect(page.locator('#use')).to_contain_text('現行のMAEは具体例で求めた3個')
                expect(page.locator('#use')).to_contain_text('新方式を候補にし')
            expect(page.locator('#tabs [data-tab=use]')).to_be_focused()
            if key != 'central-limit-theorem':
                expect(page.locator('#use .eq')).to_have_count(0)
                page.locator('#use').get_by_role('button', name='具体例で計算を見る').click()
                expect(page.locator('#worked')).to_contain_text(WORKED_RESULT[key])
                expect(page.locator('#tabs [data-tab=worked]')).to_be_focused()
                page.locator('#tabs [data-tab=use]').click()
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
            if key == 'central-limit-theorem':
                expect(page.locator('#worked h3')).to_have_text('倉庫の処理時間を監視する')
                formulas = page.locator('#worked .eq annotation').all_text_contents()
                assert r'\frac{\sigma}{\sqrt n}' in formulas[0]
                assert r'\frac{a-\mu}{\mathrm{SE}_n}' in formulas[1]
                assert r'\frac{12}{\sqrt{64}}' in formulas[2] and r'1-\Phi(2)' in formulas[2]
                assert r'\frac{12}{\sqrt{16}}' in formulas[3] and r'1-\Phi(1)' in formulas[3]
                expect(page.locator('#worked')).to_contain_text('普段と同じ処理状況')
                expect(page.locator('#worked')).to_contain_text('100回中約2回、16件なら約16回')
            elif key == 'weighted-mean':
                formulas = page.locator('#worked .eq annotation').all_text_contents()
                assert r'\sum_{i=1}^n w_ix_i' in formulas[0]
                assert r'2\times4+6\times6' in formulas[1] and '5.5' in formulas[1]
                expect(page.locator('#worked')).to_contain_text('納品1件を一票')
            elif key == 'mae':
                formulas = page.locator('#worked .eq annotation').all_text_contents()
                assert r'\sum_{i=1}^n |e_i|' in formulas[0]
                assert '24-30=-6' in formulas[1]
                assert '6+3+0' in formulas[2]
                expect(page.locator('#worked')).to_contain_text('的中した商品も分母の3件')
            page.evaluate('document.fonts.ready')
            assert page.locator('#worked .eq').evaluate_all(
                'equations => equations.every(e => e.scrollWidth - e.clientWidth <= 2)'
            )
            expect(page.locator('#series')).to_be_hidden()
            expect(page.locator('#experiment')).to_be_hidden()
            expect(page.locator('#worked :is(input, select, .learning-figure)')).to_have_count(0)
            tabs.nth(1).click()
            expect(page.locator('#lab')).to_be_visible()
            page.reload()
            expect(page.locator('#lab')).to_be_visible()

        page.evaluate("location.hash = '#variance'")
        expect(tabs.first).to_have_attribute('data-tab', 'lab')
        expect(page.locator('#lab')).to_be_visible()
        expect(page.locator('.entry-intro')).to_have_count(0)
        assert not errors, (width, errors)
        print(f'{width}px: 6 comparisons, both paths, reload, unrelated lesson, layout', flush=True)
        page.close()
    browser.close()
