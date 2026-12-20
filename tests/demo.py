# 4P3X PreFlight™ · 4P3X AI™ · Kyzel Kreates™ · MIT
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height in [(320, 568), (360, 640), (390, 667), (390, 844), (1280, 820)]:
        page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
        errors = []
        page.on("pageerror", lambda ex: errors.append(str(ex)))
        page.on(
            "request", lambda req: errors.append(req.url) if req.url.startswith("http") else None
        )
        page.goto(Path("docs/index.html").resolve().as_uri())
        assert page.locator("input").count() == 0
        for i, sample in enumerate(["broken", "private", "manifest", "fixed"]):
            page.locator("#choices button").nth(i).click()
            expect(page.locator("#sample")).to_have_text("sample-" + sample + ".zip")
            expect(page.locator("#result")).to_have_text("PASS" if i == 3 else "REVIEW")
            expect(page.locator("#summary")).to_have_text(
                ["Missing app.js", "Private file detected", "Missing 512 × 512 icon", ""][i]
            )
            expect(page.locator("#detailTitle")).to_have_text(
                "What passed" if i == 3 else "What to review"
            )
            if i == 3:
                expect(page.locator("#reasons")).to_contain_text("Verify real device")
            page.evaluate("window.scrollTo(0, 0)")
            expect(page.locator("#result")).to_be_in_viewport(ratio=1)
            if i != 3:
                expect(page.locator("#summary")).to_be_in_viewport(ratio=1)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            with page.expect_download() as dl:
                page.locator("#download").click()
            assert (
                dl.value.path().read_bytes() == Path("docs/sample-" + sample + ".zip").read_bytes()
            )
            with page.expect_download() as dl:
                page.locator("#report").click()
            assert "debug.log" not in dl.value.path().read_text()
        assert not errors, errors
        print("PASS isolated demo, four samples, downloads and diagnostic privacy", width)
        page.close()
    browser.close()

# Reopen the saved demo after terminating Chromium, without a warm HTTP cache.
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 390, "height": 667}, offline=True)
    page.goto(Path("docs/index.html").resolve().as_uri())
    expect(page.locator("#summary")).to_have_text("Missing app.js")
    expect(page.locator("#reasons li").first).to_be_in_viewport(ratio=1)
    page.evaluate("""() => {
        const choices = document.querySelectorAll('#choices button');
        for (const index of [3, 0, 2, 1, 3]) choices[index].click();
    }""")
    expect(page.locator("#result")).to_have_text("PASS")
    expect(page.locator("#summary")).to_be_empty()
    expect(page.locator("#detailTitle")).to_have_text("What passed")
    page.get_by_role("button", name="Missing script").click()
    expect(page.locator("#summary")).to_have_text("Missing app.js")
    expect(page.locator("#detailTitle")).to_have_text("What to review")
    browser.close()
    print("PASS saved HTML restart offline and rapid sample switching")
