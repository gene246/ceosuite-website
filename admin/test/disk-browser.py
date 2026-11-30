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
    page.locator("[data-tab=changes]").click()
    publish = page.get_by_role("button", name="Publish To Website", exact=True)
    expect(publish).to_be_enabled()
    expect(page.get_by_role("button", name="Version history")).to_have_count(0)
    with page.expect_popup() as review_tab:
        page.get_by_role("link", name="Open full preview", exact=True).click()
    review = review_tab.value
    expect(review.locator("#review-frame")).to_be_visible(timeout=30000)
    preview = review.frame_locator("iframe")
    expect(preview.locator("#regional-language")).to_be_attached(timeout=30000)
    region = preview.locator("#regional-language a[data-locale='zh-sg']").first
    region.evaluate("link => link.click()")
    expect(preview.locator("html")).to_have_attribute("data-locale", "zh-sg")
    review.close()
    expect(page.get_by_role("heading", name="Website with changes")).to_be_visible()
    expect(publish).to_be_enabled()
    browser.close()
