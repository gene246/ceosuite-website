import os
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(reduced_motion="reduce")
    page.context.route("https://**/*", lambda route: route.abort())
    origin = os.environ["CMS_BROWSER_ORIGIN"]
    page.goto(origin + "/admin/")
    page.get_by_label("Email").fill("seo@test.invalid")
    page.get_by_role("button", name="Continue", exact=True).click()
    page.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
    page.get_by_role("button", name="Sign in").click()
    publish = page.get_by_role("button", name="Publish", exact=True)
    expect(publish).to_be_enabled()
    expect(page.get_by_role("button", name="Version history")).to_have_count(0)
    page.get_by_role("button", name="Preview", exact=True).click()
    dialog = page.get_by_role("dialog")
    expect(dialog.locator("iframe")).to_have_attribute("src", "/cms-preview/en-sg/")
    preview = dialog.frame_locator("iframe")
    expect(preview.locator("#regional-language")).to_be_attached()
    region = preview.locator("#regional-language a[data-locale='zh-sg']").first
    region.evaluate("link => link.click()")
    expect(preview.locator("html")).to_have_attribute("data-locale", "zh-sg")
    assert any(frame.url == origin + "/cms-preview/zh-sg/" for frame in page.frames)
    dialog.get_by_role("button", name="Close", exact=True).click()
    publish.click()
    expect(dialog.locator("#dialog-title")).to_have_text("Publish this draft?")
    dialog.get_by_role("button", name="Continue", exact=True).click()
    expect(dialog.get_by_role("button", name="Publish", exact=True)).to_be_visible()
    dialog.get_by_role("button", name="Cancel", exact=True).click()
    expect(publish).to_be_enabled()
    browser.close()
