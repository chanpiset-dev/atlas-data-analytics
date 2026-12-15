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
    expect(toggles).to_have_count(7)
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
    expect(reasons).to_contain_text('各店舗を販売個数で重み付けする。')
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
                '各起点までのデータだけを使い',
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

        # The selected quantile star and card can paint over an inert map.
        reasons.get_by_role('link').click()
        expect(page.locator('#title')).to_contain_text('分位予測')
        # Hiding the background must not change any full-screen lesson pixels.
        page.evaluate('document.fonts.ready')
        lesson_view = page.screenshot(animations='disabled')
        hidden_map = page.screenshot(animations='disabled', style='#world { visibility: hidden }')
        assert lesson_view == hidden_map, f'{width}px: map overlaps the lesson'
        press(page.locator('#close'), touch)
        expect(reasons).to_be_visible()

    lesson = time.get_by_role('link', name='時系列分割')
    press(lesson, touch)
    expect(reasons.locator('li')).to_have_count(2)
    expect(reasons).to_contain_text('時系列分割の境目をずらして分割を繰り返し')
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
        expect(reasons).to_contain_text('区間スコアで区間の幅や実績の外れ具合を比べられる。')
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

    page.goto(BASE)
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


def check_switch_lesson(page, width):
    touch = width < 500
    page.goto(TRIAL)
    press(page.locator('[data-branch-toggle=descriptive]'), touch)
    variance = page.locator('#branch-descriptive [href="#variance"]')
    median = page.locator('#branch-descriptive [href="#median"]')
    press(variance, touch)
    expect(page.locator('#panel')).to_be_hidden()
    press(variance, touch)
    expect(page.locator('#title')).to_contain_text('分散')
    page.locator('[data-tab=worked]').click()

    if touch:
        # The full-screen drawer exposes concepts through its related-concepts links.
        page.locator('#links .concept-orbit [href="#median"]').tap()
    elif width == 1363:
        median.click()
    else:
        median.press('Enter')
    expect(page.locator('#panel')).to_be_visible()
    expect(page.locator('#title')).to_contain_text('中央値')
    expect(page.locator('#definition')).to_be_visible()
    expect(page.locator('.overview-reasons strong')).to_have_text('中央値')
    expect(median).to_have_attribute('aria-current', 'true')
    expect(variance).not_to_have_attribute('aria-current', 'true')
    assert page.url.endswith('#median/definition')

    if not touch:
        page.locator('#close').click()
        expect(median).to_be_focused()
        page.go_forward()
        expect(page.locator('#title')).to_contain_text('中央値')
    page.reload()
    expect(page.locator('#title')).to_contain_text('中央値')
    expect(median).to_have_attribute('aria-current', 'true')
    page.go_back()
    expect(page.locator('#panel')).to_be_hidden()
    assert page.url == TRIAL
    page.go_forward()
    expect(page.locator('#title')).to_contain_text('中央値')
    page.locator('#close').click()
    expect(page.locator('#panel')).to_be_hidden()


EXPANDED_FIELDS = {
    'aggregation': [('weighted-mean', 'aggregation-grain')],
    'forecast-validation': [
        ('naive-forecast', 'chronological-split'), ('chronological-split', 'rolling-origin'),
        ('naive-forecast', 'mase'), ('rolling-origin', 'mase'),
        ('quantile-forecast', 'pinball-loss'), ('quantile-forecast', 'interval-coverage'),
        ('interval-coverage', 'interval-score'), ('pinball-loss', 'interval-score'),
    ],
    'forecasting': [
        ('error', 'me'), ('error', 'mae'), ('error', 'rmse'), ('me', 'mae'),
        ('mae', 'rmse'), ('mae', 'mape'), ('mae', 'wape'), ('mape', 'wape'),
    ],
    'sampling': [
        ('joint-distribution', 'covariance'), ('covariance', 'pearson-correlation'),
        ('joint-distribution', 'random-sample'), ('random-sample', 'sampling-distribution'),
        ('sampling-distribution', 'standard-error'), ('covariance', 'standard-error'),
        ('standard-error', 'central-limit-theorem'),
    ],
    'descriptive': [
        ('mean', 'median'), ('mean', 'variance'), ('median', 'variance'),
    ],
    'distribution': [
        ('empirical-distribution', 'quantile'), ('quantile', 'iqr'),
        ('iqr', 'standard-deviation'), ('standard-deviation', 'standard-score'),
    ],
    'probability': [
        ('event-probability', 'conditional-probability'), ('conditional-probability', 'event-independence'),
        ('conditional-probability', 'bayes-theorem'), ('event-probability', 'random-variable'),
        ('random-variable', 'discrete-distribution'), ('discrete-distribution', 'expectation'),
        ('expectation', 'distribution-variance'),
    ],
}


def check_expanded_fields(page, width):
    touch = width == 320
    page.goto(TRIAL)
    reasons = page.locator('.overview-reasons')
    for field, edges in EXPANDED_FIELDS.items():
        toggle = page.locator(f'[data-branch-toggle="{field}"]')
        branch = page.locator(f'#branch-{field}')
        press(toggle, touch)
        expect(toggle).to_have_attribute('aria-expanded', 'true')
        expect(page.locator('.overview-branch:visible')).to_have_count(1)
        expect(reasons).to_be_hidden()
        names = dict(branch.locator('.overview-child').evaluate_all(
            "(stars) => stars.map(star => [star.hash.slice(1), star.querySelector('b').textContent])"
        ))
        check_star_links(page, branch, len({end for edge in edges for end in edge}), set(edges))
        previous = {}
        for concept, name in names.items():
            star = branch.locator(f'.overview-child[href="#{concept}"]')
            # Bottom stars can be behind the open explanation until the diagram scrolls.
            star.evaluate("(node) => node.scrollIntoView({block:'center'})")
            press(star, touch)
            expect(reasons.locator('strong')).to_have_text(name)
            expect(reasons).to_be_in_viewport(ratio=1)
            expect(page.locator('#panel')).to_be_hidden()
            partners = [b if a == concept else a for a, b in edges if concept in (a, b)]
            actual = reasons.locator('li').evaluate_all(
                "(items) => items.map(li => [li.querySelector('b').textContent, li.lastChild.textContent.trim()])"
            )
            assert {label for label, _ in actual} == {names[p] for p in partners}, (field, concept, actual)
            for label, text in actual:
                assert text.endswith('。') and text.count('。') == 1
                key = frozenset([name, label])
                assert previous.setdefault(key, text) == text
            expect(page.locator('.overview-relation.is-related')).to_have_count(len(partners))
            for endpoint in [concept, *partners]:
                label = branch.locator(f'.overview-child[href="#{endpoint}"] b')
                expect(label).to_be_in_viewport(ratio=1)
                box = label.bounding_box()
                assert box['y'] + box['height'] <= reasons.bounding_box()['y'], (field, concept, endpoint)
            if touch and concept == 'mae':
                expect(reasons.get_by_text('全5件・スクロールで続きを読む')).to_be_visible()
                listing = reasons.locator('ul')
                expect(listing).to_have_attribute('tabindex', '0')
                listing.focus()
                listing.press('End')
                end = listing.locator('li').last
                expect(end).to_be_in_viewport(ratio=.99)
                assert end.bounding_box()['y'] + end.bounding_box()['height'] <= (
                    listing.bounding_box()['y'] + listing.bounding_box()['height'] + 1
                )
            assert page.url == TRIAL
        assert len(previous) == len(edges)
        detail = reasons.get_by_role('link')
        press(detail, touch)
        expect(page.locator('#panel')).to_be_visible()
        page.locator('#close').click()
        expect(page.locator('#panel')).to_be_hidden()
        expect(reasons).to_be_visible()
        expect(detail).to_be_focused()
        print(f'{width}px {field}: {len(names)} stars, {2 * len(edges)} directions, labels and return', flush=True)

    for field, edges in EXPANDED_FIELDS.items():
        page.goto(TRIAL + '#map/' + field)
        hits = page.locator('#sky .hit')
        expect(hits).to_have_count(len(edges))
        for hit in hits.all():
            hit.evaluate('line => line.onclick()')
            link = page.locator('#connection a')
            target = link.get_attribute('href').split('/')[-1]
            expect(link).to_have_text(('定義' if target == 'definition' else '性質') + 'を見る →')

    page.goto(BASE + '#map/probability')
    expect(page.locator('#sky .node')).to_have_count(8)
    page.goto(TRIAL + '#conditional-probability/PC2')
    expect(page.locator('#proof #prop-PC2')).to_be_visible()
    page.goto(TRIAL + '#map/sampling')
    expect(page.locator('#sky .node')).to_have_count(7)
    page.goto(TRIAL + '#central-limit-theorem/SC7')
    expect(page.locator('#proof #prop-SC7')).to_be_visible()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1024, 1363):
        page = browser.new_page(viewport={'width': width, 'height': {320: 700, 390: 844}.get(width, 900)}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        check_overview(page, width)
        if width in (320, 1363):
            check_switch_lesson(page, width)
        if width in (320, 1363):
            check_expanded_fields(page, width)
        assert not errors, errors
        print(f'{width}px: expand, collapse, switch, detail, close, reload, back and direct URLs', flush=True)
        page.close()
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    check_switch_lesson(page, 1600)
    page.close()
    # A tall card used to cover covariance and standard error on short screens.
    page = browser.new_page(viewport={'width': 320, 'height': 568}, has_touch=True)
    page.goto(TRIAL)
    page.locator('[data-branch-toggle=sampling]').tap()
    for concept in ('covariance', 'standard-error'):
        star = page.locator(f'#branch-sampling [href="#{concept}"]')
        star.tap()
        card = page.locator('.overview-reasons')
        expect(card.locator('ul')).to_have_attribute('tabindex', '0')
        for endpoint in page.locator('.overview-relation.is-related').evaluate_all(
            "(lines) => [...new Set(lines.flatMap(l => [l.dataset.from, l.dataset.to]))]"
        ):
            label = page.locator(f'#branch-sampling [href="#{endpoint}"] b')
            expect(label).to_be_in_viewport(ratio=1)
            box = label.bounding_box()
            assert box['y'] + box['height'] <= card.bounding_box()['y']
    page.close()
    browser.close()
