"""Capture the same views against two builds. Compare stdout with diff."""
import hashlib
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else (Path(__file__).resolve().parents[2] / "public/index.html").as_uri()


def capture(page, label):
    page.mouse.move(1, 1)
    page.evaluate("async () => {await document.fonts.ready; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame)}")
    state = page.evaluate("""() => ({
      text: document.body.innerText,
      input: Array.from(document.querySelectorAll('input,select'), el => el.value),
      math: Array.from(document.querySelectorAll('annotation'), el => el.textContent),
      items: Array.from(document.querySelectorAll('.lit'), el => el.dataset.item),
      graph: document.querySelector('#chart').innerHTML
    })""")
    pixels = page.screenshot(animations="disabled")
    if os.getenv("SNAPSHOT_DIR"):
        folder = Path(os.environ["SNAPSHOT_DIR"])
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{page.viewport_size['width']}-{label}.png").write_bytes(pixels)
    print(page.viewport_size["width"], label, hashlib.sha256(pixels).hexdigest(),
          hashlib.sha256(json.dumps(state).encode()).hexdigest(), flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height in [(1363, 936), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url+'#map/forecasting')
        page.wait_for_selector(".node")
        capture(page, "atlas")
        for key in ("error", "me", "mae", "rmse", "mape", "wape"):
            page.click(f'#sky a[href="#{key}"]')
            for tab in ("lab", "definition", "worked", "proof", "use", "quiz"):
                page.click(f'[data-tab="{tab}"]')
                capture(page, key + "-" + tab)
            page.click("#close")
            page.wait_for_selector("#panel", state="hidden")
        assert not errors, errors
        page.close()
    browser.close()
