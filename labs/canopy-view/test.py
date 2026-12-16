from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1080, "height": 760})
    page.goto((here / "index.html").as_uri())
    assert page.inner_text("#gaps").endswith(": 1")
    page.locator("#cursor").fill("32")
    assert page.inner_text("#ph b") == "8.50"
    assert page.evaluate("""() => {
        const ctx=canvas.getContext('2d');
        const px=Math.floor(54+(canvas.clientWidth-68)*21/71);
        return !ctx.getImageData(px,0,1,250).data.some((v,i)=>i%4===0&&v===195);
    }""")
    page.click("#ec")
    assert page.get_attribute("#ec", "aria-pressed") == "true"
    page.set_input_files("#file", str(here.parent / "sample.json"))
    assert page.inner_text("#name") == "sample.json"
    page.set_input_files("#file", dict(name="empty.json",mimeType="application/json",buffer=b"[]"))
    assert page.inner_text("#error") and page.inner_text("#name") == "sample.json"
    page.set_viewport_size({"width": 360, "height": 800})
    assert page.evaluate("document.documentElement.scrollWidth <= 360")
    browser.close()
