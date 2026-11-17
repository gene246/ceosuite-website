"""Regression checks for regional routes, article filters and persistent documents."""
import re
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:5500"


def ready(page):
    page.wait_for_function("!!window.SiteLocale?.identify && !!window.BrandNavigation")


def same_document(page):
    assert page.evaluate("window.editorialDocument === document")


def visit(page, brand, path):
    page.evaluate("([brand,path]) => BrandNavigation.visit(SiteLocale.link(path))", [brand, path])


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(reduced_motion="reduce")
    context.route(re.compile("^https://"), lambda route: route.abort())
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for width in (390, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE + "/workwise/blogs.html")
        ready(page)
        page.evaluate("window.editorialDocument = document")
        expect(page.locator(".ww-editorial-header h1")).to_have_text("Blogs")
        expect(page.locator('[name="selected_category"]')).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator('[name="blog_search"]').fill("hospitality")
        page.locator('[name="blog_sorting"]').select_option("a-to-z")
        expect(page.locator("main a.group:has(h6)")).to_have_count(1)
        page.get_by_role("button", name="Search", exact=True).click()
        same_document(page)
        page.locator("main a.group:has(h6)").click()
        expect(page.locator("[data-article-back]")).to_be_visible()
        same_document(page)
        page.locator("[data-article-back]").click()
        expect(page.locator('[name="blog_search"]')).to_have_value("hospitality")
        expect(page.locator('[name="blog_sorting"]')).to_have_value("a-to-z")
        same_document(page)
        page.go_forward()
        expect(page.locator("[data-article-back]")).to_be_visible()
        same_document(page)
        page.go_back()
        expect(page.locator('[name="blog_sorting"]')).to_have_value("a-to-z")
        for path, title in (("why-choose-us.html", "Why Work Wise?"), ("property-owner.html", "Partner with us"), ("blogs.html", "Blogs")):
            visit(page, "workwise", path)
            expect(page.locator(".ww-editorial-header h1")).to_have_text(title)
            same_document(page)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        visit(page, "workwise", "faqs.html")
        frame_el = page.locator('iframe[data-brand-view="workwise"]:visible')
        expect(frame_el).to_have_count(1)
        frame = frame_el.element_handle().content_frame()
        expect(frame.locator(".ww-editorial-header h1")).to_have_text("FAQs")
        question = frame.locator('.faq-question[aria-expanded="false"]:visible').first
        question = frame.locator('[aria-controls="' + question.get_attribute("aria-controls") + '"]')
        question.click()
        expect(question).to_have_attribute("aria-expanded", "true")
        same_document(page)
        ready(frame)
        frame.evaluate("BrandNavigation.visit(SiteLocale.link('blogs.html'))")
        expect(frame.locator(".ww-article-filters")).to_be_visible()
        frame.locator('[name="blog_search"]').fill("hospitality")
        expect(page).to_have_url(re.compile("blog_search=hospitality"))
        same_document(page)
        print(f"Work Wise {width}px: filters, editorial pages, FAQ, history and compatibility view passed", flush=True)

    page.goto(BASE + "/en-sg/blog/")
    ready(page)
    page.evaluate("window.editorialDocument = document")
    visit(page, "ceosuite", "news.html")
    expect(page.locator('[name="news_search"]')).to_be_visible()
    expect(page.locator(".article-grid > a")).to_have_count(9)
    same_document(page)
    page.locator(".article-grid > a").first.click()
    expect(page.locator("[data-article-back]")).to_be_visible()
    same_document(page)
    page.go_back()
    expect(page.locator('[name="news_search"]')).to_be_visible()
    same_document(page)
    page.go_back()
    expect(page.locator('[name="blog_search"]')).to_be_visible()
    same_document(page)
    # Brand switching retains the outer browser document as well.
    page.evaluate("BrandNavigation.visit('/workwise/en-hk/')")
    expect(page.locator('iframe[data-brand-view="workwise"]:visible')).to_have_count(1)
    same_document(page)
    page.go_back()
    expect(page.locator('[name="blog_search"]')).to_be_visible()
    same_document(page)
    page.goto(BASE + "/workwise/index.html")
    ready(page)
    page.evaluate("window.editorialDocument = document")
    page.locator(".ww-nav summary").filter(has_text="Good to know").hover()
    page.locator(".ww-nav").get_by_role("link", name="Stories & ideas").click()
    expect(page).to_have_url(re.compile("/workwise/en-hk/blogs/"))
    expect(page.locator('iframe[data-brand-view="workwise"]:visible')).to_have_count(1)
    same_document(page)
    page.go_back()
    expect(page.locator(".ww-hero")).to_be_visible()
    same_document(page)
    page.locator('[data-space-tab="private-offices"]').click()
    expect(page.locator('[data-space-tab="private-offices"]')).to_have_attribute("aria-selected", "true")
    assert not errors, errors
    print("CEO SUITE: regional blog/news routes, article history and cross-brand navigation passed", flush=True)
    browser.close()
