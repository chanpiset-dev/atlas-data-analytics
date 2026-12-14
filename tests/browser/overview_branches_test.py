"""Exercise the opt-in overview branches and existing Atlas routes."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = Path(__file__).resolve().parents[2].joinpath('public/index.html').as_uri()
TRIAL = BASE + '?branches=1&intro=1'


def press(locator, touch):
    if touch:
        locator.tap()
    else:
        locator.press('Enter')


def check_star_links(page, branch, count, related):
    expect(branch.locator('a .overview-child-star')).to_have_count(count)
    paths = page.locator('.overview-membership')
    expect(paths).to_have_count(count)
    for path in paths.all():
        expect(path).to_have_attribute('d', re.compile(r'^M.* C'))
    assert len({path.get_attribute('d').split(' C')[0] for path in paths.all()}) == count

    icons = branch.locator('.overview-child-star svg path').evaluate_all("(paths) => paths.map(path => path.getAttribute('d'))")
    assert len(set(icons)) == count
    colors = branch.locator('.overview-child-star').evaluate_all("(stars) => stars.map(star => getComputedStyle(star).color)")
    assert len(set(colors)) > 1
    expect(branch.get_by_text('概念の関係')).to_be_visible()
    edges = page.locator('.overview-relation').evaluate_all(
        "(paths) => paths.map(({ dataset }) => [dataset.from, dataset.to])"
    )
    assert set(map(tuple, edges)) == related


def check_overview(page, width):
    touch = width < 500
    page.goto(TRIAL)
    orbit = page.locator('.home-orbit')
    expect(orbit).to_be_visible()
    expect(orbit.locator('.orbit-node')).to_have_count(7)
    toggles = orbit.locator('button[data-branch-toggle]')
    expect(toggles).to_have_count(2)
    aggregation = orbit.locator('[data-branch-toggle=aggregation]')
    forecasting = orbit.locator('[data-branch-toggle=forecast-validation]')
    group = page.locator('#branch-aggregation')
    time = page.locator('#branch-forecast-validation')
    expect(group).to_be_hidden()
    expect(time).to_be_hidden()
    expect(page.locator('.overview-connector')).to_be_hidden()

    press(aggregation, touch)
    expect(aggregation).to_have_attribute('aria-expanded', 'true')
    expect(group.get_by_role('link')).to_have_count(2)
    check_star_links(page, group, 2, {("weighted-mean", "aggregation-grain")})
    expect(page.locator('.overview-connector')).to_be_visible()
    expect(orbit).to_be_visible()
    assert page.url == TRIAL
    reasons = page.locator('.overview-reasons')
    expect(reasons).to_be_hidden()
    weighted = group.get_by_role('link', name='加重平均', exact=True)
    press(weighted, touch)
    expect(reasons).to_contain_text('店舗単位と販売1個単位では平均単価が異なる。')
    expect(page.locator('.overview-relation.is-related')).to_have_count(1)
    expect(page.locator('.overview-membership.is-related')).to_have_attribute('data-to', 'weighted-mean')
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url == TRIAL
    press(aggregation, touch)
    expect(aggregation).to_have_attribute('aria-expanded', 'false')
    expect(group).to_be_hidden()
    expect(page.locator('.overview-connector')).to_be_hidden()

    press(aggregation, touch)
    press(forecasting, touch)
    expect(aggregation).to_have_attribute('aria-expanded', 'false')
    expect(forecasting).to_have_attribute('aria-expanded', 'true')
    expect(group).to_be_hidden()
    expect(reasons).to_be_hidden()
    expect(time).to_be_visible()
    expect(time.get_by_role('link')).to_have_count(8)
    check_star_links(page, time, 8, {
        ("naive-forecast", "chronological-split"),
        ("chronological-split", "rolling-origin"),
        ("naive-forecast", "mase"),
        ("rolling-origin", "mase"),
        ("quantile-forecast", "pinball-loss"),
        ("quantile-forecast", "interval-coverage"),
        ("interval-coverage", "interval-score"),
        ("pinball-loss", "interval-score"),
    })
    assert page.locator('.overview-workspace').evaluate('e=>e.scrollWidth - e.clientWidth <= 2')
    for link in time.get_by_role('link').all():
        assert link.bounding_box()['height'] >= 44
    assert page.locator('.overview-workspace').evaluate(
        "(e)=>e.classList.contains('branch-stacked')"
    ) == (width < 900)

    if touch:
        for concept, partners, summaries in [
            ('mase', ['naive-forecast', 'rolling-origin'], [
                '学習期間で測ったナイーブ予測のずれの大きさの平均',
                'それぞれの起点までに得られたデータで計算する',
            ]),
            ('quantile-forecast', ['pinball-loss', 'interval-coverage'], [
                '上下の分位予測で作った区間に、実績が入った割合を見る。',
            ]),
        ]:
            press(time.locator(f'a[href="#{concept}"]'), touch)
            for summary in summaries:
                expect(reasons).to_contain_text(summary)
            expect(page.locator('#panel')).to_be_hidden()
            expect(reasons.get_by_role('link')).to_be_in_viewport(ratio=1)
            card_top = reasons.bounding_box()['y']
            for star in [concept, *partners]:
                label = time.locator(f'a[href="#{star}"] b')
                expect(label).to_be_in_viewport(ratio=1)
                rect = label.bounding_box()
                assert rect['y'] + rect['height'] <= card_top, (width, concept, star)

    lesson = time.get_by_role('link', name='時系列分割')
    press(lesson, touch)
    expect(reasons.locator('li')).to_have_count(2)
    expect(reasons).to_contain_text('起点を動かし、各起点から同じ期間先を評価する。')
    expect(lesson).to_have_attribute('data-selected', '')
    assert lesson.bounding_box()['y'] + lesson.bounding_box()['height'] <= reasons.bounding_box()['y']
    related = page.locator('.overview-relation.is-related')
    expect(related).to_have_count(2)
    assert related.evaluate_all("(edges) => edges.every(e => [e.dataset.from, e.dataset.to].includes('chronological-split'))")
    expect(page.locator('.overview-relation:not(.is-related)')).to_have_count(6)
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url == TRIAL
    press(lesson, touch)
    expect(page.locator('#title')).to_contain_text('時系列分割')
    assert page.url.endswith('#chronological-split/definition')
    expect(time).to_be_visible()
    expect(lesson).to_have_attribute('aria-current', 'true')
    page.locator('#close').click()
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url == TRIAL
    expect(lesson).to_be_focused()
    expect(time).to_be_visible()

    if touch:
        last = time.get_by_role('link', name='区間スコア', exact=True)
        press(last, touch)
        expect(reasons).to_contain_text('区間スコアは幅と区間外への罰則の両方を加える。')
        last.scroll_into_view_if_needed()
        world = page.locator('#world')
        before = world.evaluate('node => node.scrollTop')
        press(last, touch)
        expect(page.locator('#title')).to_contain_text('区間スコア')
        page.locator('#close').click()
        expect(last).to_be_focused()
        assert abs(world.evaluate('node => node.scrollTop') - before) <= 2

    press(lesson, touch)
    details = reasons.get_by_role('link', name='時系列分割の詳細を開く')
    expect(details).to_be_in_viewport()
    press(details, touch)
    page.reload()
    expect(time).to_be_visible()
    expect(page.locator('#panel')).to_be_visible()
    page.go_back()
    expect(page.locator('#panel')).to_be_hidden()
    expect(lesson).to_be_focused()
    expect(time).to_be_visible()
    expect(reasons).to_be_visible()
    expect(related).to_have_count(2)

    close_branch = time.get_by_role('button', name='時系列と分布予測の評価の枝を閉じる')
    press(close_branch, touch)
    expect(forecasting).to_be_focused()
    expect(time).to_be_hidden()
    expect(reasons).to_be_hidden()

    press(orbit.locator('[data-map=forecasting]'), touch)
    expect(orbit).to_have_count(0)
    assert page.url.endswith('#map/forecasting')
    expect(page.locator('#sky a.node')).to_have_count(6)

    page.goto(TRIAL + '#map/forecast-validation')
    expect(orbit).to_have_count(0)
    expect(page.locator('#sky a.node')).to_have_count(8)
    page.goto(TRIAL + '#chronological-split/use')
    expect(page.locator('#use')).to_be_visible()
    expect(orbit).to_have_count(0)
    page.goto(TRIAL + '#chronological-split/FV2')
    expect(page.locator('#proof #prop-FV2')).to_be_visible()
    expect(orbit).to_have_count(0)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1024, 1363):
        page = browser.new_page(viewport={'width': width, 'height': {320: 700, 390: 844}.get(width, 900)}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        check_overview(page, width)
        assert not errors, errors
        print(f'{width}px: expand, collapse, switch, detail, close, reload, back and direct URLs', flush=True)
        page.close()
    browser.close()
