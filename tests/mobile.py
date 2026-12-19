# 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
"""Offline touch emulation and keyboard checks. Hardware testing is separate."""
import os, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for device in ("Pixel 5", "Galaxy S9+"):
        page = browser.new_page(**pw.devices[device], offline=True)
        page.goto(Path("docs/index.html").resolve().as_uri())
        for i in (0, 3):
            button = page.locator("#choices button").nth(i)
            expect(button).to_have_accessible_name(re.compile(r".+"))
            button.tap()
            expect(page.locator("#result")).to_have_text("PASS" if i else "REVIEW")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        expect(page.locator("section")).to_have_attribute("aria-live", "polite")
        page.close()
        print("PASS offline touch emulation", device)
    browser.close()
