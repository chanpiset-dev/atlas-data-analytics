"""Definition-first navigation and display checks for the 39 Atlas lessons."""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT.joinpath('public/index.html').as_uri()
LESSONS = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e',
     '''import {lessons} from './src/core/registry.js'
     console.log(JSON.stringify(lessons.map(({id, lead, readerLesson}) =>
       [id, lead, readerLesson?.question.answer ?? null])))'''], cwd=ROOT
))
assert len(LESSONS) == 39 and sum(answer is not None for _, _, answer in LESSONS) == 33

REPRESENTATIVES = {
    'rmse': 'lab', 'mape': 'use', 'variance': 'lab', 'aggregation-grain': 'lab',
    'quantile': 'definition', 'bayes-theorem': 'worked', 'joint-distribution': 'lab',
    'standard-error': 'lab', 'rolling-origin': 'lab', 'interval-score': 'use',
}


def fit(page):
    assert page.locator('#scroll').evaluate('e => e.scrollWidth - e.clientWidth <= 2')
    assert page.evaluate('document.documentElement.scrollWidth - innerWidth <= 2')


def tab(page, name):
    control = page.locator(f'#tabs [data-tab="{name}"]')
    control.click()
    expect(control).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#' + name)).to_be_visible()
    fit(page)


def high_risk(page):
    page.goto(BASE + '#standard-error/lab')
    slider = page.get_by_role('slider', name='標本サイズ')
    expect(slider).to_have_value('4')
    page.get_by_role('button', name='再生', exact=True).click()
    page.wait_for_function('Number(document.querySelector(".sample-slider input").value) > 4')
    page.get_by_role('button', name='一時停止', exact=True).click()
    paused = slider.input_value()
    page.wait_for_timeout(300)
    expect(slider).to_have_value(paused)
    page.get_by_role('button', name='最初に戻す', exact=True).click()
    expect(slider).to_have_value('4')
    page.locator('[data-field=mode]').select_option('without')
    expect(page.locator('.readout')).to_contain_text('0')

    page.goto(BASE + '#bayes-theorem/lab')
    expect(page.locator('.readout')).to_contain_text('66.67%')
    page.locator('.entry-primary-controls input').fill('10')
    expect(page.locator('.readout')).to_contain_text('50%')
    tab(page, 'worked')
    expect(page.locator('#worked')).to_contain_text('40%')
    tab(page, 'lab')
    expect(page.locator('.readout')).to_contain_text('50%')

    page.goto(BASE + '#rolling-origin/lab')
    expect(page.locator('.readout')).to_have_text('8個')
    page.locator('[data-field=horizon]').select_option('2')
    expect(page.locator('.readout')).to_have_text('3個')

    page.goto(BASE + '#rmse/lab')
    page.locator('#focusSpread').click()
    expect(page.locator('#spread input')).to_be_focused()
    page.locator('#spread input').fill('10')
    expect(page.locator('#value')).to_have_text('17.32 個')


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(320, 700), (1363, 900)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 500)
        page.set_default_timeout(3500)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for concept, lead, answer in LESSONS:
            try:
                page.goto(BASE + '#' + concept)
                page.evaluate('document.fonts.ready')
                expect(page.locator('#tabs [data-tab]').first).to_have_attribute('data-tab', 'definition')
                expect(page.locator('#definition')).to_be_visible()
                fit(page)
                if answer is not None:
                    expect(page.locator('#definition > .entry-example')).to_be_visible()
                    assert page.locator('#definition > .entry-example').evaluate(
                        'figure => Boolean(figure.compareDocumentPosition(document.querySelector("#definition .eq")) & Node.DOCUMENT_POSITION_FOLLOWING)'
                    )
                page.locator('#definition [data-go=lab]').click()
                expect(page.locator('#lab')).to_be_visible()
                fit(page)
                page.reload()
                expect(page.locator('#lab')).to_be_visible()
                tab(page, 'worked')
                expect(page.locator('#worked .katex').last).to_be_visible()
                expect(page.locator('#series')).to_be_hidden()
                expect(page.locator('#experiment')).to_be_hidden()
                tab(page, 'proof')
                expect(page.locator('#prop-' + lead)).to_be_visible()
                tab(page, 'quiz')
                if answer is not None:
                    question = page.locator('#quiz .exercise').last
                    question.locator('button').nth(answer).click()
                    expect(question).to_have_attribute('data-result', 'correct')
                    question.locator('[data-go=use]').click()
                else:
                    tab(page, 'definition')
                    page.locator('#definition [data-go=use]').click()
                expect(page.locator('#use')).to_be_visible()
                fit(page)
                expect(page.locator('.katex-error')).to_have_count(0)
                if os.getenv('ATLAS_SCREENSHOTS') and concept in REPRESENTATIVES:
                    tab(page, REPRESENTATIVES[concept])
                    page.screenshot(path=f'{os.environ["ATLAS_SCREENSHOTS"]}/{width}-{concept}.png')
                assert not errors, errors
            except Exception as exc:
                raise AssertionError(f'{width}px, #{concept}: {exc}') from exc
        high_risk(page)
        assert not errors, errors
        print(f'{width}px: 39 concept routes × six tabs; high-risk controls passed', flush=True)
        page.close()
    browser.close()
