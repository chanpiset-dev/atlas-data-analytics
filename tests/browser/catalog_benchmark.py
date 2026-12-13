"""Compare real local Atlas builds. Pass the generated index.html files as arguments."""
import json
import os
import sys
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

WIDTHS = [(390, 844), (1363, 936)]
QUERIES = ['予測', '平均', 'MAE']


def benchmark(browser, document, width, height):
    startup = []
    context = browser.new_context(viewport={'width': width, 'height': height}, locale='ja-JP')
    page = context.new_page()
    for trial in range(11):
        page.goto('about:blank')
        page.goto(document.as_uri(), wait_until='load')
        value = page.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd")
        if trial > 0:
            startup.append(value)

    page.evaluate('document.fonts.ready')
    result = page.evaluate("""queries => {
      const search = document.querySelector('#search');
      const list = document.querySelector('#list');
      const catalog = document.querySelectorAll('#directory .index-entry').length;
      const sky = document.querySelectorAll('.home-orbit .orbit-node,.constellations .star,.constellations a.index-entry').length;
      const durations = [];
      let hits = {};
      for (let i = 0; i < 11; i++) {
        for (const term of queries) {
          search.value = term;
          const before = performance.now();
          search.dispatchEvent(new Event('input', {bubbles: true}));
          list.getBoundingClientRect();
          const elapsed = performance.now() - before;
          hits[term] = list.querySelectorAll('a').length;
          if (i > 0) durations.push(elapsed);
        }
      }
      return {catalog, sky, hits, durations};
    }""", QUERIES)
    context.close()
    durations = result.pop('durations')
    return {
        'width': width,
        'height': height,
        'app_js_bytes': (document.parent / 'app.js').stat().st_size,
        **result,
        'dom_content_loaded_median_ms': round(median(startup), 2),
        'dom_content_loaded_max_ms': round(max(startup), 2),
        'search_median_ms': round(median(durations), 2),
        'search_max_ms': round(max(durations), 2),
    }


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for name in sys.argv[1:]:
        document = Path(name).resolve(strict=True)
        print(json.dumps({'path': name, 'chromium': browser.version, 'runs': [
            benchmark(browser, document, width, height) for width, height in WIDTHS
        ]}, ensure_ascii=False), flush=True)
    browser.close()
