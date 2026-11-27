"""Exercise real menu links, partial visits and history on project-root Live Server."""
import re
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:5500/"


def mark(page):
    page.wait_for_function("!!window.BrandNavigation")
    page.evaluate("window.originalHeader = document.querySelector('header')")


def same_document(page):
    assert page.evaluate("window.originalHeader === document.querySelector('header')")


def current_view(page, brand):
    view = page.locator(f'iframe[data-brand-view="{brand}"]:visible')
    expect(view).to_have_count(1)
    assert view.evaluate("""el => {
      const box = el.getBoundingClientRect();
      return box.left === 0 && box.top === 0 && Math.abs(box.width-innerWidth)<1
        && Math.abs(box.height-innerHeight)<1 && document.elementFromPoint(innerWidth/2,innerHeight/2) === el;
    }""")
    return view.element_handle().content_frame()


def brand_journey(page, width):
    page.set_viewport_size({"width": width, "height": 850})
    page.goto(BASE)
    expect(page).to_have_url(BASE + "ceosuite/")
    mark(page)
    if width < 1024:
        page.locator(".header-menu-btn:visible").click()
        menu = page.locator(".mobile-menu.active")
        menu.get_by_role("button", name="About Us submenu").click()
    else:
        menu = page.locator(".desktop-menu")
        menu.locator(".about-us-menu > a").hover()
    menu.get_by_role("link", name="Our Brands", exact=True).click()
    expect(page).to_have_url(re.compile(r"/ceosuite/our-brands.html$"))
    same_document(page)
    assert not page.locator(".mobile-menu.active").count()
    page.go_back()
    expect(page.locator(".concept-hero")).to_be_visible()
    same_document(page)
    page.go_forward()
    expect(page).to_have_url(re.compile(r"/ceosuite/our-brands.html$"))
    expect(page.locator('main h1')).to_have_text('Our Brands')
    card = page.locator("main a[href*='workwise/']")
    expect(card).to_be_visible()
    page.evaluate("window.journeyDocument = document")
    card.click()
    expect(page).to_have_url(re.compile(r"/workwise/(index.html)?$"))
    assert page.evaluate("window.journeyDocument === document")
    ww = current_view(page, "workwise")
    assert page.title() == ww.title()
    assert ww.evaluate("document.documentElement.scrollWidth === innerWidth")
    ww.evaluate("window.journeyHeader = document.querySelector('header')")
    ww.locator('.concept-actions a[href*="type=booking"]').click()
    expect(page).to_have_url(re.compile(r"/workwise/get-in-touch.html\?type=booking#workspace-booking$"))
    expect(ww.locator("#booking-step1")).to_be_visible()
    ww.locator('label[for="private-office"]').click()
    expect(ww.locator("#loc-nan-fung-tower")).to_be_disabled()
    ww.locator('label[for="coworking-zone"]').click()
    ww.locator('label[for="loc-nan-fung-tower"]').click()
    ww.locator("#booking-step1 .booking-step-next-btn").click()
    ww.locator('#booking-step2 [name="date"]').fill("2027-12-10")
    ww.locator("[data-wizard-next]").click()
    expect(ww.locator("#booking-step3")).to_be_visible()
    expect(ww.locator('#booking-step3 [name="location"]')).to_have_value("Nan Fung Tower")
    assert ww.evaluate("window.journeyHeader === document.querySelector('header')")
    ww.locator("footer").get_by_role("link", name="CEO Suite Website").click()
    expect(page).to_have_url(BASE + "ceosuite/")
    ceo = current_view(page, "ceosuite")
    expect(ceo.locator(".concept-hero")).to_be_visible()
    page.go_back()
    expect(page).to_have_url(re.compile(r"/workwise/get-in-touch.html\?type=booking#workspace-booking$"))
    expect(current_view(page, "workwise").locator("#booking-step3")).to_be_visible()
    page.go_back()
    expect(current_view(page, "workwise").locator(".concept-hero")).to_be_visible()
    page.go_back()
    expect(card).to_be_visible()
    expect(page.locator("iframe[data-brand-view]:visible")).to_have_count(0)
    page.go_forward()
    expect(current_view(page, "workwise").locator(".concept-hero")).to_be_visible()
    assert page.evaluate("window.journeyDocument === document")
    assert len(page.context.pages) == 1


def direct_brand_links(page):
    for start in ("workwise/blog/future-of-flexible-work-asia.html", "workwise/404.html"):
        page.goto(BASE + start)
        page.evaluate("window.journeyDocument = document")
        page.locator("footer").get_by_role("link", name="CEO Suite Website").click()
        expect(page).to_have_url(BASE + "ceosuite/")
        ceo = current_view(page, "ceosuite")
        expect(ceo.locator(".concept-hero")).to_be_visible()
        assert ceo.title() == page.title()
        page.go_back()
        expect(page).to_have_url(BASE + start)
        expect(page.locator("iframe[data-brand-view]:visible")).to_have_count(0)
        assert page.evaluate("window.journeyDocument === document")
        page.go_forward()
        expect(current_view(page, "ceosuite").locator(".concept-hero")).to_be_visible()
        page.reload()
        expect(page.locator("html")).to_have_attribute("data-site", "ceosuite")
        expect(page.locator("iframe[data-brand-view]")).to_have_count(0)


def frame_policy_fallback(page):
    page.goto(BASE + "ceosuite/our-brands.html")
    target = BASE + "workwise/index.html"
    # Some static hosts forbid framing. Only the staged response gets that policy.
    page.route(target, lambda route: route.fulfill(status=200, content_type="text/html",
               headers={"Content-Security-Policy": "frame-ancestors 'none'"}, body="<main></main>"), times=1)
    page.locator("main a[href*='workwise/']").click()
    expect(page).to_have_url(target)
    expect(page.locator("html")).to_have_attribute("data-site", "workwise")
    expect(page.locator(".concept-hero")).to_be_visible()


def filters_and_article(page):
    page.goto(BASE + "ceosuite/book-a-meeting-room.html")
    room = page.locator('[data-enquire-room][href*="centennial-tower"]').first
    room.click()
    enquiry = page.locator('form[data-template="meetingRoom"]')
    expect(enquiry).to_be_visible()
    expect(enquiry.locator('[name=location]')).to_have_value("Centennial Tower")
    expect(enquiry.locator('[name=message]')).to_have_value(re.compile("Centennial Tower"))

    page.goto(BASE + "ceosuite/locations.html")
    mark(page)
    dropdown = page.locator('.custom-dropdown:has(input[name="location"])')
    dropdown.locator(".selected-text").click()
    dropdown.locator('li[data-slug="singapore"]:not([aria-disabled="true"])').click()
    expect(page).to_have_url(re.compile("ceo_loc=singapore"))
    same_document(page)
    expect(dropdown).not_to_have_class(re.compile(r"\bactive\b"))
    page.go_back()
    expect(page.locator(".js-location-showing")).to_have_text("Showing 25 locations")
    same_document(page)

    page.goto(BASE + "workwise/blogs.html")
    mark(page)
    article = page.locator("main a.group:has(h6)").first
    article.click()
    copy = page.get_by_role("button", name="Copy page link")
    expect(copy).to_be_visible()
    same_document(page)
    copy.click()
    assert page.evaluate("navigator.clipboard.readText()") == page.url
    page.locator("main [data-article-back]").click()
    expect(article).to_be_visible()
    same_document(page)

    page.goto(BASE + "workwise/space/for-teams-who-need-focus-and-privacy.html")
    mark(page)
    page.locator('main a[href*="booking_space=private-office"]').first.click()
    expect(page.locator("#private-office")).to_be_checked()
    same_document(page)

    page.goto(BASE + "ceosuite/blog/5-things-only-startup-business-owners-understand-2.html")
    mark(page)
    page.locator('footer a[href$="privacy-policy.html"]').first.click()
    expect(page.locator("html")).to_have_attribute("data-page", "privacy-policy")
    page.go_back()
    expect(page.locator("[data-copy-page]")).to_be_visible()
    same_document(page)


def workspace_galleries(page):
    for width in (320, 1440):
        page.set_viewport_size({"width": width, "height": 850})
        for brand, total in (("ceosuite", 7), ("workwise", 3)):
            page.goto(BASE + brand + "/")
            gallery = page.locator(".workspace-gallery")
            count = gallery.locator(".gallery-count")
            if brand == "ceosuite":
                expect(gallery.get_by_role("button")).to_have_count(0)
                expect(gallery.get_by_role("link",name="Visit Centennial Tower Singapore")).to_have_attribute("href",re.compile("location/centennial-tower.html$"))
                continue
            gallery.locator(".gallery-preview").first.click()
            expect(count).to_have_text(f"02 / {total:02}")
            previous = gallery.get_by_role("button", name="Previous workspace photograph")
            previous.focus()
            previous.press("ArrowLeft")
            expect(count).to_have_text(f"01 / {total:02}")
            previous.click()
            expect(count).to_have_text(f"{total:02} / {total:02}")
            photo = gallery.locator(".concept-photos img:not([hidden])")
            expect(gallery.locator("[aria-live]")).to_have_text(photo.get_attribute("alt"))
            assert photo.evaluate("el => getComputedStyle(el).animationName === 'none'")
    page.goto(BASE + "ceosuite/location/centennial-tower.html")
    nav = page.get_by_role("navigation", name="On this page")
    amenities = nav.get_by_role("link", name="Amenities")
    amenities.click()
    expect(amenities).to_have_attribute("aria-current", "location")


def header_after_scroll(page):
    for brand, route in (("ceosuite", "partner-page.html"), ("workwise", "index.html")):
        for width in (390, 1536):
            page.set_viewport_size({"width": width, "height": 850})
            page.goto(BASE + brand + "/" + route)
            # The recovered handler sets the transparent-header class on the way back up.
            page.evaluate("window.scrollTo({top:240, behavior:'instant'})")
            page.wait_for_function("scrollY >= 50")
            header = page.locator("header")
            surface = "rgb(255, 255, 255)" if brand == "ceosuite" else "rgb(37, 37, 37)"
            expect(header).to_have_css("background-color", surface)
            page.evaluate("window.scrollTo({top:0, behavior:'instant'})")
            expect(header).to_have_class(re.compile("common-header-transparent"))
            expect(header).to_have_css("background-color", surface)
            if brand == "ceosuite":
                logo = header.locator(".desktop-menu .logo img.default-logo")
                expect(logo).to_be_visible()
                expect(logo).to_have_attribute("src", re.compile(r"Group-11\.svg$"))
                expect(logo).to_have_css("filter", "none")
                expect(header.locator(".desktop-menu .logo>a")).to_have_css("background-color", "rgba(0, 0, 0, 0)")
                expect(header).to_have_css("background-image", "none")
            if width == 390:
                menu = header.locator(".header-menu-btn:visible")
                expect(menu).to_have_css("color", "rgb(34, 34, 34)" if brand == "ceosuite" else "rgb(247, 247, 247)")
                if brand == "ceosuite":
                    expect(menu.locator(".buger-black")).to_be_visible()
                    expect(menu.locator(".buger-white")).to_be_hidden()
                menu.click()
                expect(header.locator(".mobile-menu.active")).to_be_visible()
            else:
                nav = header.locator(".desktop-menu nav>.nav-menu>li:not(.header-booknow-btn)>a").first
                expect(nav).to_have_css("color", "rgb(34, 34, 34)" if brand == "ceosuite" else "rgb(247, 247, 247)")
                if brand == "ceosuite":
                    locations = header.get_by_role("button", name="Locations", exact=True)
                    expect(locations).to_have_css("color", "rgb(34, 34, 34)")
                    locations.hover()
                    expect(header.locator(".regional-menu-options:visible a")).to_have_text(["Southeast Asia", "East Asia"])
                    for icon in (".header-phone-icon", ".header-search-btn"):
                        expect(header.locator(".desktop-menu " + icon).first).to_have_css("filter", "brightness(0)")
                    expect(header.locator(".desktop-menu .header-phone-icon+span")).to_have_css("color", "rgb(34, 34, 34)" if brand == "ceosuite" else "rgb(247, 247, 247)")


def brand_footers(page):
    for brand in ("ceosuite", "workwise"):
        for width in (390, 1440):
            page.set_viewport_size({"width": width, "height": 850})
            page.goto(BASE + brand + "/")
            footer = page.locator("footer")
            footer.scroll_into_view_if_needed()
            expect(footer.locator('a[href*="visibleone.com"]')).to_have_count(0)
            for group in footer.locator(".footer-menu .menu > li").all():
                expect(group.locator(".sub-menu a").first).to_be_visible()
            expect(footer.get_by_role("link", name="Privacy Policy")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            if brand == "ceosuite":
                expect(footer.locator(".footer-our-locations-menu .sub-menu a")).to_have_count(12)
                footer.get_by_role("button", name="Subscribe Now").click()
                expect(page.get_by_role("link", name="Subscribe by email")).to_be_visible()
            else:
                expect(footer.get_by_role("link", name="CEO Suite Website")).to_be_visible()


def public_menu(page):
    labels = ["Locations", "Office & Services", "Compare Plans", "About Us", "Enquire Now"]
    for width in (390, 1024, 1280, 1536, 1920):
        page.set_viewport_size({"width": width, "height": 850})
        page.goto(BASE + "ceosuite/location/centennial-tower.html")
        if width == 390:
            page.locator("header .header-menu-btn:visible").click()
            menu = page.locator("header .mobile-menu.active .primary-menu > ul")
        else:
            menu = page.locator("header .desktop-menu nav > ul")
        if width >= 1024:
            cta = menu.get_by_role("link", name="Enquire Now").bounding_box()
            phone = page.locator('.desktop-menu a[href^="tel:"]').bounding_box()
            assert phone["x"] - (cta["x"] + cta["width"]) >= 12
            assert cta["height"] <= 44
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        expect(menu.locator(":scope > li > a, :scope > .regional-menu-item > button")).to_have_text(labels)
        about = menu.locator(".about-us-menu")
        if width == 390:
            about.locator(".brand-menu-toggle").click()
        else:
            about.locator(":scope > a").hover()
        groups = about.locator(".about-links-panel > li")
        expect(groups.locator(".about-group-label")).to_have_text(["Our Company", "Resources"])
        expect(groups.nth(0).locator("a")).to_have_text(["Our Brands", "Careers", "Partners"])
        expect(groups.nth(1).locator("a")).to_have_text(["FAQ", "Blog", "News"])
        expect(groups.nth(1).get_by_role("link", name="News")).to_be_visible()
        expect(menu.get_by_role("link", name="Compare Plans")).to_have_attribute("href", "../compare-plans.html")
        menu.get_by_role("link", name="Enquire Now").click()
        expect(page.locator('#enquiry [name=enquiryType]')).to_be_attached()
        page.locator('#enquiry [name=enquiryType]').select_option('tour',force=True)
        expect(page.locator('#enquiry form[data-template="tourRequest"]')).to_be_visible()



def comparison_and_chat(page):
    page.set_viewport_size({"width":1440,"height":850})
    page.goto(BASE + "ceosuite/location/centennial-tower.html")
    mark(page)
    page.locator("header .desktop-menu").get_by_role("link", name="Compare Plans").click()
    expect(page).to_have_url(BASE + "ceosuite/compare-plans.html")
    same_document(page)
    expect(page.locator(".plan-grid article")).to_have_count(4)
    page.locator(".plan-faq summary").first.click()
    expect(page.locator(".plan-faq details[open] p").first).to_be_visible()
    page.get_by_role("link", name="Get a Quote").first.click()
    expect(page.locator("#enquiry")).to_be_in_viewport()
    for width in (390, 1440):
        page.set_viewport_size({"width":width,"height":850})
        for brand, path in (("ceosuite", "ceosuite/index.html"), ("workwise", "workwise/locations.html")):
            page.goto(BASE + path)
            chat = page.locator(".workspace-whatsapp")
            expected = page.evaluate("brand => 'https://wa.me/' + window.__ENV__[brand].whatsapp", brand)
            assert expected.startswith("https://wa.me/")
            expect(chat).to_have_attribute("href", expected)
            expect(chat).to_have_attribute("aria-label", re.compile(r"WhatsApp"))
            expect(chat).to_be_visible()


def office_walkthroughs(page):
    for width in (390, 1440):
        page.set_viewport_size({"width": width, "height": 850})
        page.goto(BASE + "ceosuite/")
        page.get_by_role("link", name="Take a 3D tour").click()
        tours = page.locator("#virtual-tour")
        offices = tours.get_by_role("combobox", name="Choose an office")
        for option in tours.locator("select option").all():
            url = option.get_attribute("value")
            offices.click()
            page.get_by_role("option",name=option.inner_text(),exact=True).click()
            expect(tours.locator("iframe")).to_have_attribute("src", url)
            expect(tours.locator("iframe")).to_have_attribute("title", "3D virtual tour · " + option.inner_text())
            expect(tours.get_by_role("link", name="Open tour in Matterport")).to_have_attribute("href", url)
        for slug in ("centennial-tower", "k11-atelier-victoria-dockside", "lujiazui-finance-plaza"):
            page.goto(BASE + "ceosuite/location/" + slug + ".html")
            page.get_by_role("link", name="3D Tour", exact=True).click()
            expect(page.locator("#virtual-tour iframe")).to_be_in_viewport()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
        context.route(re.compile("^https://"), lambda route: route.abort())
        page = context.new_page()
        page.set_default_timeout(6500)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 and r.url.startswith(BASE) else None)
        for width in (320, 390, 768, 1024, 1440):
            brand_journey(page, width)
            print(f"{width}px menu, booking and return link passed", flush=True)
        direct_brand_links(page)
        frame_policy_fallback(page)
        filters_and_article(page)
        workspace_galleries(page)
        header_after_scroll(page)
        brand_footers(page)
        public_menu(page)
        comparison_and_chat(page)
        office_walkthroughs(page)
        assert not errors, errors
        print("Filters, clipboard, history and persistent document checks passed")
        browser.close()
