"""Browser acceptance for the editor and a staff-only draft preview."""
import json
import os
import re
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

origin = os.environ["CMS_BROWSER_ORIGIN"]
cookie_name, cookie_value = os.environ["CMS_BROWSER_COOKIE"].split("=", 1)
inputs = json.loads(os.environ["CMS_BROWSER_EXPECTED"])
shots = os.environ.get("CMS_SCREENSHOTS")

def shot(page, name):
    """Save a full-page screenshot when CMS_SCREENSHOTS names a folder."""
    if shots:
        page.screenshot(path=os.path.join(shots, name + ".png"), full_page=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []

    def action_home(page):
        expect(page.get_by_role("dialog")).to_be_hidden()
        expect(page.locator("#editor")).to_have_js_property("inert", False)
        tab = page.locator("[data-tab=action]")
        if tab.get_attribute("aria-current") != "page":
            tab.click()
            return
        breadcrumb = page.locator(".lf-trail").get_by_role("button", name="Action", exact=True)
        if breadcrumb.count():
            breadcrumb.click()
            leave = page.get_by_role("dialog").get_by_role("button", name="Leave", exact=True)
            actions = page.locator(".primary-actions")
            expect(leave.or_(actions).first).to_be_visible()
            if leave.is_visible():
                leave.click()
            expect(actions).to_be_visible()
            return
        back = page.get_by_role("button", name="Back to Lists", exact=True)
        if back.count():
            back.click()
        all_actions = page.get_by_role("button", name="All Actions", exact=True)
        if all_actions.count():
            all_actions.click()

    def listed_section(page, verb, label):
        action_home(page)
        page.locator(".primary-actions").get_by_role("button", name=verb, exact=True).click()
        page.get_by_role("button", name=label, exact=True).click()
        expect(page.locator("#editor")).to_have_js_property("inert", False, timeout=15000)

    def edit_section(page, label):
        if label in ("Website pages", "Other photos"):
            action_home(page)
            components = page.get_by_role("region", name="Individual Components")
            components.get_by_role("button", name="Home Page" if label == "Website pages" else "Website Photos", exact=True).click()
        else:
            listed_section(page, "Edit", "Building Listings" if label == "Building listings" else label)

    def changes(page):
        page.locator("[data-tab=changes]").click()

    def change_row(page, title):
        name = page.locator("th[scope=row] > strong").filter(has_text=re.compile(r"^" + re.escape(title) + r"$"))
        return page.get_by_role("table", name="Staged changes").get_by_role("row").filter(has=name)

    def review_staged(page):
        page.get_by_role("dialog").get_by_role("button", name="No, review changes").click()
        expect(page.locator("[data-tab=changes]")).to_have_attribute("aria-current", "page")
        expect(page.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
        expect(page.locator("#message")).to_be_hidden()

    def sign_in(username, viewport, screen=None):
        page = browser.new_page(viewport=viewport, screen=screen or viewport, reduced_motion="reduce")
        page.on("pageerror", lambda error: errors.append(error.stack or str(error)))
        page.context.route("https://**/*", lambda route: route.abort())
        page.goto(origin + "/admin/")
        expect(page.get_by_role("heading", name="Staff sign in")).to_be_visible()
        for brand in ("CEO SUITE", "Work Wise"):
            expect(page.get_by_role("img", name=brand, exact=True)).not_to_have_js_property("naturalWidth", 0)
        assert page.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#772b35"
        expect(page.get_by_label("Password")).not_to_be_visible()
        page.get_by_role("button", name="Privacy Statement", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("necessary session cookie")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_role("button", name="Terms & Conditions", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("assigned permissions")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_label("Username").fill(username)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_role("button", name="Back", exact=True).click()
        expect(page.get_by_label("Username")).to_have_value(username)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
        page.get_by_role("button", name="Sign in").click()
        expect(page.get_by_role("navigation", name="CMS workspace").get_by_role("button")).to_have_count(3)
        expect(page.locator("#staff-name")).to_have_text(username)
        expect(page.locator("[data-tab=home]")).to_have_attribute("aria-current", "page")
        expect(page.frame_locator("iframe[title='Current website preview']").locator("html")).to_be_attached(timeout=15000)
        edit_section(page, "Website pages")
        settings = page.get_by_role("button", name="Settings", exact=True)
        try:
            expect(settings).to_be_visible(timeout=10000)
            settings.evaluate("el => el.scrollIntoView({block:'center'})")
            settings.click(timeout=10000)
        except Exception as error:
            raise AssertionError(f"{error}\n{page.locator('#message').text_content()}\n{errors}") from error
        return page

    def full_width_page_preview(page):
        preview = page.locator(".visual-page")
        expect(preview.locator(".page-inspector")).to_be_hidden()
        assert preview.evaluate("""el => {
            const section = el.getBoundingClientRect();
            const frame = el.querySelector('iframe').getBoundingClientRect();
            return Math.abs(section.left - frame.left) < 1 && Math.abs(section.right - frame.right) < 1;
        }""")


    def no_overflow(page):
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

    def check_translation_layout(page):
        fields = page.locator(".lf-review .lf-fields").bounding_box()
        hours = page.get_by_label("Translated opening hours").bounding_box()
        previous_bottom = hours["y"] + hours["height"]
        for title in ("Translated Building Details", "Translated Facilities", "Translated Services"):
            group = page.get_by_role("group", name=title, exact=True).bounding_box()
            assert abs(group["x"] - fields["x"]) < 1, title
            assert abs(group["width"] - fields["width"]) < 1, title
            assert group["y"] >= previous_bottom, title
            previous_bottom = group["y"] + group["height"]

    for viewport in ({"width": 375, "height": 667}, {"width": 1024, "height": 768}, {"width": 1366, "height": 1024}):
        blocked = browser.new_page(viewport=viewport, has_touch=True, is_mobile=True)
        session_requests = []
        blocked.on("request", lambda request: session_requests.append(request.url) if "/api/session" in request.url else None)
        for path in ("/admin/", "/admin/review.html"):
            blocked.goto(origin + path)
            expect(blocked.get_by_role("heading", name="Laptop or Desktop Required")).to_be_visible()
            expect(blocked.get_by_role("button")).to_have_count(0)
            expect(blocked.get_by_role("textbox")).to_have_count(0)
            no_overflow(blocked)
        assert not session_requests
        blocked.close()
    compact = browser.new_page(viewport={"width": 800, "height": 480})
    compact.goto(origin + "/admin/")
    expect(compact.get_by_role("heading", name="Staff Sign In")).to_be_visible()
    no_overflow(compact)
    compact.close()

    editor = sign_in("S-SuperAdmin01", {"width": 1366, "height": 900})
    expect(editor.locator("#staff-role")).to_have_text("Super")
    expect(editor.locator("html")).to_have_attribute("data-brand", "ceosuite")
    action_home(editor)
    fixed = editor.get_by_role("region", name="Individual Components")
    expect(fixed.get_by_role("button", name="Centennial Tower", exact=True)).to_have_count(0)
    expect(fixed.get_by_role("region", name="Enquire Now", exact=True).get_by_role("button", name="Contact Us Form")).to_be_visible()
    fixed.get_by_role("button", name="Contact Details", exact=True).click()
    expect(editor.get_by_label("Main phone", exact=True)).to_be_visible()
    address = editor.get_by_label("Address", exact=True)
    optional_contact = editor.locator("details.optional-fields > summary")
    expect(address).to_be_hidden()
    optional_contact.click()
    expect(address).to_be_visible()
    address.fill("42 Example Street")
    optional_contact.click()
    editor.get_by_role("button", name="Preview Change", exact=True).click()
    contact_preview = editor.frame_locator("iframe[title='Contact Page Preview']")
    expect(contact_preview.locator("main").get_by_text("42 Example Street", exact=True).first).to_be_attached(timeout=15000)
    optional_contact.click()
    expect(address).to_have_value("42 Example Street")
    address.fill("")
    action_home(editor)
    fixed.get_by_role("region", name="About Us", exact=True).get_by_role("region", name="Resources").get_by_role("button", name="Blog", exact=True).click()
    editor.get_by_role("button", name="Settings", exact=True).click()
    expect(editor.get_by_label("Browser Tab Title", exact=True)).to_have_value("Blog | CEO SUITE")
    search_description = editor.get_by_label("Search Results Description", exact=True)
    expect(search_description).to_be_hidden()
    editor.locator("details.optional-fields > summary").click()
    expect(search_description).to_be_visible()
    editor.get_by_text("Page Content", exact=True).click()
    expect(editor.get_by_label("Page Heading · Blog", exact=True)).to_have_value("Blog")
    editor.get_by_text("Category Filter", exact=True).click()
    expect(editor.get_by_label("Categories Button", exact=True)).to_have_value("Categories")
    expect(editor.get_by_label("Category Option · Leadership", exact=True)).to_have_value("Leadership")
    expect(editor.get_by_text("Original: Blog", exact=True)).to_have_count(0)
    action_home(editor)
    editor.get_by_role("region", name="Individual Components").get_by_role("button", name="Page Not Found (404)", exact=True).click()
    expect(editor.get_by_text("This is the template for the Page Not Found screen.", exact=True)).to_be_visible()
    not_found = editor.frame_locator("iframe[title='Edit website text']")
    expect(not_found.locator(".not-found").get_by_role("heading", name="Page not found")).to_be_visible(timeout=15000)
    expect(not_found.locator(".interior-hero")).to_have_count(0)
    expect(not_found.locator(".site-header__inner .regional-controls")).to_be_visible()
    listed_section(editor, "Edit", "Career Vacancies")
    editor.get_by_label("Vacancy", exact=True).select_option("career/marketing-manager-ceo-suite.html")
    expect(editor.get_by_role("heading", name="Marketing Manager CEO Suite", exact=True)).to_be_visible()
    expect(editor.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    editor.get_by_label("Country", exact=True).select_option("cn")
    expect(editor.get_by_label("Language edition")).to_have_value("en-cn")
    expect(editor.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    with editor.expect_response(lambda response: "/fields?" in response.url and "locale=zh-cn" in response.url) as chinese_fields:
        editor.get_by_label("Language edition").select_option("zh-cn")
    assert chinese_fields.value.ok
    expect(editor.get_by_label("Language edition").locator('option[value="zh-cn"]')).to_have_text("Simplified Chinese")
    expect(editor.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    editor.get_by_role("button", name="Back to Career Vacancies", exact=True).click()
    expect(editor.get_by_label("Vacancy", exact=True)).to_be_visible()
    listed_section(editor, "Edit", "Building Listings")
    editor.locator(".lf-option").filter(has_text="Singapore").click()
    editor.locator(".lf-option").filter(has_text="Singapore").click()
    editor.locator(".lf-option").filter(has_text="Centennial Tower").click()
    editor.get_by_role("button", name="Edit Building Page", exact=True).click()
    expect(editor.get_by_label("Language edition")).to_have_value("en-sg")
    expect(editor.locator("iframe[title='Edit website text']")).to_have_attribute("src", re.compile(r"/location/centennial-tower/"))
    editor.get_by_role("button", name="Back to Building Listing", exact=True).click()
    expect(editor.get_by_role("heading", name="Edit Centennial Tower", exact=True)).to_be_visible()
    details = editor.get_by_role("group", name="Building Details", exact=True)
    expect(details.get_by_label("Detail Name")).to_have_count(0)
    english_bullet = details.get_by_label("Bullet text").first
    expect(english_bullet).to_have_value("34-storey")
    updated_bullet = "Building height: 34 storeys"
    english_bullet.fill(updated_bullet)
    editor.get_by_role("button", name="Preview change").click()
    building = editor.frame_locator("iframe[title='Building on the Website']")
    expect(building.locator(".custom-list-style li").first).to_have_text(updated_bullet, timeout=15000)
    expect(building.locator(".custom-list-style li").nth(1)).to_have_text("14 passenger lifts and 2 carpark lifts")
    editor.get_by_role("button", name="Back to editing").click()
    editor.get_by_role("group", name="Singapore", exact=True).get_by_label("Chinese (Simplified)", exact=True).check()
    editor.get_by_text("Check or edit each language", exact=True).click()
    editor.locator('[data-field="review-locale"]').select_option("zh-sg")
    translated = editor.get_by_role("group", name="Translated Building Details", exact=True)
    expect(translated.get_by_label("Detail Name")).to_have_count(0)
    translated.get_by_label("Bullet text").first.fill("楼高：34层")
    editor.get_by_role("button", name="Preview change").click()
    expect(building.locator(".custom-list-style li").first).to_have_text("楼高：34层", timeout=15000)
    editor.get_by_label("Preview language").select_option("en-sg")
    expect(building.locator(".custom-list-style li").first).to_have_text(updated_bullet, timeout=15000)
    editor.locator(".lf-trail").get_by_role("button", name="Action", exact=True).click()
    editor.get_by_role("dialog").get_by_role("button", name="Leave", exact=True).click()
    edit_section(editor, "Website pages")
    editor.get_by_role("button", name="Settings", exact=True).click()
    assert editor.locator("#content label .field-label").first.evaluate("el => getComputedStyle(el).textTransform") == "uppercase"
    assert editor.locator("#content select").first.evaluate("el => getComputedStyle(el).textTransform") == "none"

    no_overflow(editor)
    assert editor.locator("#content").evaluate("el => getComputedStyle(el).overflowY") == "visible"
    assert editor.locator("body").evaluate("el => getComputedStyle(el).overflowY") != "hidden"
    dialog = editor.get_by_role("dialog")
    expect(editor.get_by_role("link", name="View approval")).to_be_hidden()
    expect(editor.locator("#editor")).to_have_js_property("inert", False)
    expect(editor.get_by_label("Language edition")).to_have_value("en-sg")
    heading = editor.locator(f'#content [name="{inputs["heading"]}"]')
    try:
        expect(heading).to_be_attached()
    except AssertionError as error:
        fields = editor.locator("#content [name]").evaluate_all("els => els.slice(0, 10).map(el => [el.name, el.value])")
        raise AssertionError(f"{error}\n{editor.locator('#message').text_content()}\n{fields}\n{errors}") from error
    editor.get_by_role("button", name="Edit page visually", exact=True).click()
    full_width_page_preview(editor)
    visual = editor.frame_locator("iframe[title='Edit website text']")
    visual_text = visual.locator("#home-title [data-cms-field]").first
    expect(visual_text).to_have_attribute("contenteditable", "plaintext-only")
    visual_text.fill("Visual editor regression")
    expect(heading).to_have_value("Visual editor regression")
    picture = visual.locator("img[data-cms-photo]:visible").first
    original = picture.get_attribute("src")
    picture.evaluate("el => el.click()")
    expect(editor.locator(".page-inspector")).to_be_visible()
    photo_url = "**/api/brands/ceosuite/media"
    fake_key = "ceosuite/00000000-0000-4000-8000-000000000001.png"
    editor.route(photo_url, lambda route: route.fulfill(json={"key": fake_key}))
    editor.get_by_label("Choose a replacement photo").set_input_files(
        {"name": "sample.png", "mimeType": "image/png", "buffer": b"test payload"}
    )
    expect(picture).to_have_attribute("src", re.compile(r"/api/brands/ceosuite/media/"))
    editor.get_by_role("button", name="Restore original photo").click()
    expect(picture).to_have_attribute("src", original)
    editor.unroute(photo_url)
    editor.get_by_role("button", name="Settings", exact=True).click()
    heading.evaluate("el => { el.closest('details').open = true; }")
    new_copy = "Preview before saving in Chromium"
    heading.fill(new_copy)
    expect(editor.locator("#content select[name=record]")).to_have_count(0)
    action_home(editor)
    components = editor.get_by_role("region", name="Individual Components")
    expect(components.get_by_role("button", name="Contact Details", exact=True)).to_be_visible()
    with editor.expect_response(lambda response: '/fields?' in response.url and 'page=about-us.html' in response.url) as about_fields:
        components.get_by_role("button", name="About Us", exact=True).click()
    assert about_fields.value.ok
    expect(editor.get_by_role("heading", name="About Us", exact=True)).to_be_visible()
    expect(editor.locator("#unsaved")).to_contain_text(re.compile(r"\d+ staged changes?"))
    expect(editor.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    edit_section(editor, "Website pages")
    expect(heading).to_have_value(new_copy)
    writes = []
    editor.on("request", lambda request: writes.append(request.post_data_json) if request.url.endswith("/prepare-publish") else None)
    changes(editor)
    with editor.expect_popup() as review_tab:
        editor.get_by_role("link", name="Open full preview", exact=True).click()
    preview = review_tab.value
    expect(preview.locator("#review-frame")).to_be_visible()
    try:
        expect(preview.frame_locator("iframe").locator("#home-title[data-cms-copy]")).to_contain_text(new_copy, timeout=12000)
    except AssertionError as error:
        frame = preview.frames[-1]
        raise AssertionError(f"{frame.url} {frame.locator('body').inner_text()[:350]} headings: {frame.locator('h1').all_text_contents()}") from error
    for device, width in [("Laptop", 1366), ("Tablet", 768), ("Mobile", 390)]:
        preview.get_by_role("button", name=device, exact=True).click()
        assert preview.locator("iframe").evaluate("el => el.getBoundingClientRect().width") == width
    mobile = preview.frame_locator("iframe")
    rail = mobile.locator(".ceo-premium-workspace .swiper")
    expect(rail.locator(".swiper-slide-active")).to_have_attribute("data-swiper-slide-index", re.compile(r"[0-3]"))
    assert rail.evaluate("el => el.swiper.params.loop && el.swiper.params.centeredSlides")
    featured = mobile.locator(".home-office-squeeze")
    expect(featured.locator(".squeeze-panel")).to_have_count(5)
    assert featured.locator(".expanded").evaluate("el => Math.abs(el.offsetWidth / el.closest('.home-squeeze-window').clientWidth - .76) < .015")
    expect(mobile.locator('.perspective-stories figure[data-side="-1"]')).to_be_visible()
    expect(mobile.locator('.perspective-stories figure[data-side="1"]')).to_be_visible()
    assert mobile.locator("header.workspace-header").evaluate(
        "el => Math.abs(el.getBoundingClientRect().right - document.documentElement.clientWidth) < 1"
    )
    assert not writes
    table = editor.get_by_role("table", name="Staged changes")
    home_change = table.get_by_role("row").filter(has_text="Home page")
    expect(editor.get_by_role("button", name="View change details")).to_have_count(0)
    home_change.locator("summary").click()
    expect(home_change).to_contain_text(new_copy)
    observer = sign_in("V-Viewer01", {"width": 1366, "height": 900})
    delivery = {
        "state": "testing",
        "message": "Running automated tests.",
        "testProgress": {"completed": 3, "total": 14},
    }
    def change_delivery_phase(route):
        response = route.fetch()
        release = response.json()
        if release and release["id"] != inputs["priorCommit"]:
            release.update(delivery)
        route.fulfill(response=response, json=release)
    editor.route("**/api/brands/ceosuite/publication", change_delivery_phase)
    observer.route("**/api/brands/ceosuite/publication", change_delivery_phase)
    editor.get_by_role("button", name="Publish To Website").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Publish changes to the website?")
    expect(dialog.get_by_role("button", name="Keep editing")).to_be_visible()
    with editor.expect_response(lambda response: response.url.endswith("/api/publish")) as publish_response:
        dialog.get_by_role("button", name="Publish To Website", exact=True).click()
    published_result = publish_response.value.json()
    phase = editor.locator("#delivery-steps")
    watching = observer.locator("#delivery-steps")
    expect(phase).to_have_attribute("data-phase", "testing", timeout=15000)
    expect(watching).to_have_attribute("data-phase", "testing", timeout=15000)
    expect(observer.get_by_role("link", name="View automated tests")).to_have_count(0)
    expect(observer.locator("#delivery-status")).to_contain_text("3 of 14 steps finished")
    delivery["testProgress"] = {"completed": 8, "total": 14}
    for page in (editor, observer):
        expect(page.locator("#delivery-test-progress")).to_have_attribute("value", "8", timeout=15000)
        expect(page.locator("#delivery-status")).to_contain_text("8 of 14 steps finished")
    expect(editor.locator("#delivery-duration-value")).to_have_text(re.compile(r"00:\d{2}"))
    assert observer.request.get(origin + "/api/brands/ceosuite/publication").json()["id"] == published_result["commit"]
    delivery["state"] = "deploying"
    expect(phase).to_have_attribute("data-phase", "deploying", timeout=15000)
    expect(watching).to_have_attribute("data-phase", "deploying", timeout=15000)
    expect(observer.locator("#delivery-test-progress")).to_be_hidden()
    expect(editor.locator("#delivery-complete")).to_be_hidden()
    delivery.update(state="published", finishedAt=int(time.time() * 1000))
    expect(editor.locator("#delivery-complete")).to_be_visible(timeout=15000)
    expect(observer.locator("#delivery-complete")).to_be_visible(timeout=15000)
    assert observer.locator("#delivery-complete time").get_attribute("datetime") == editor.locator("#delivery-complete time").get_attribute("datetime")
    expect(observer.locator("#delivery-duration-value")).to_have_text(editor.locator("#delivery-duration-value").inner_text())
    observer.close()
    expect(editor.locator("#delivery-complete")).to_contain_text("Latest changes deployed")
    expect(editor.locator("#delivery-complete time")).to_have_attribute("datetime", re.compile(r"^20"))
    elapsed = editor.locator("#delivery-duration-value").inner_text()
    editor.wait_for_timeout(1100)
    expect(editor.locator("#delivery-duration-value")).to_have_text(elapsed)
    expect(editor.get_by_text("Changes saved. The website updates after deployment.")).to_be_visible()
    assert len(writes) == 1
    history = editor.locator(".deployment-history")
    expect(history.get_by_role("heading", name="Deployment History")).to_be_visible()
    cms_release = history.locator(f'li[data-version="{published_result["commit"]}"]')
    expect(cms_release).to_contain_text("ceo-editor")
    expect(cms_release.locator("time")).to_have_attribute("datetime", re.compile(r"^2026-"))
    cms_release.get_by_role("button", name="View Changes").click()
    expect(editor.get_by_role("heading", name="CMS publish: ceosuite changes")).to_be_visible()
    expect(editor.get_by_role("table", name="Version Content Changes")).to_contain_text(new_copy)
    archived = editor.frame_locator('iframe[title="Historical Website Preview"]')
    expect(archived.locator("#home-title[data-cms-copy]")).to_contain_text(new_copy)
    editor.get_by_role("button", name="Back to Changes").click()
    expect(history.get_by_text("squash merge", exact=True)).to_have_count(0)
    history.get_by_label("History Source").select_option("1")
    prior = history.locator(f'li[data-version="{inputs["baselineCommit"]}"]')
    with editor.expect_response(lambda response: response.url.endswith("/preview") and
        (response.request.post_data_json.get("historical") or {}).get("id") == inputs["baselineCommit"], timeout=20000) as prior_preview:
        prior.get_by_role("button", name="View Changes").click()
    assert prior_preview.value.ok, prior_preview.value.text()
    expect(editor.get_by_role("link", name="View Git Commit")).to_be_visible()
    expect(archived.locator("#home-title")).to_be_attached(timeout=20000)
    editor.get_by_role("button", name="Back to Changes").click()
    prior_cms = history.locator(f'li[data-version="{inputs["priorCommit"]}"]')
    prior_cms.get_by_role("button", name="View Changes").click()
    expect(archived.locator("#home-title[data-cms-copy]")).to_contain_text(inputs["english"])
    editor.get_by_role("button", name="Revert to This Version").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Revert to this version?")
    dialog.get_by_role("button", name="Revert Draft").click()
    expect(editor.get_by_text("Version restored to the draft.")).to_be_visible()
    preview.reload()
    expect(preview.frame_locator("iframe").locator("#home-title[data-cms-copy]")).to_contain_text(inputs["english"])
    preview.close()
    editor.locator("[data-tab=home]").click()
    expect(editor.frame_locator("iframe[title='Current website preview']").locator("#home-title[data-cms-copy]")).to_contain_text(new_copy)
    edit_section(editor, "Website pages")
    expect(heading).to_have_value(inputs["english"])
    expect(editor.frame_locator("iframe[title='Edit website text']").locator("#home-title")).to_be_attached()
    edit_section(editor, "Building listings")
    editor.get_by_role("button", name=re.compile("New Zealand")).click()
    editor.get_by_role("button", name=re.compile("^Auckland")).click()
    editor.get_by_role("button", name=re.compile("^Fixture Office")).click()
    expect(editor.get_by_label("Full address")).to_have_value("1 Test Street, Auckland")
    expect(editor.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-36\.85,174\.76"))
    editor.locator(".lf-trail").get_by_role("button", name="Action").click()
    editor.get_by_role("dialog").get_by_role("button", name="Leave").click()
    # Exercise the new controls without changing shared fixture drafts.
    controls = sign_in("S-SuperAdmin01", {"width": 1366, "height": 900})
    data = controls.request.get(origin + "/api/brands/ceosuite/editor").json()
    office_patch = data["draft"]["content"]["offices"]["fixture-office"]
    office_patch["translations"]["zh-sg"].pop("description", None)
    data["cloudTranslation"] = True
    office_patch["archived"] = True
    office_patch["redirect"] = "centennial-tower"
    data["draft"]["content"]["markets"]["nz"]["archived"] = True
    data["draft"]["content"]["markets"]["nz"]["redirect"] = "sg"
    controls.route("**/api/brands/ceosuite/editor", lambda route: route.fulfill(json=data))
    controls.reload()
    controls.route("**/api/brands/ceosuite/translate", lambda route: route.fulfill(json={
        "texts": ["译文" for _ in route.request.post_data_json["texts"]]
    }))
    batches = []
    def intercept_save(route):
        batches.append(route.request.post_data_json["changes"])
        route.fulfill(status=422, json={"error": "Regression test intercepted the write.", "location": {"brand":"ceosuite","category":"offices","id":"fixture-office","edition":"zh-sg","field":"language-description"}})
    controls.route("**/api/brands/ceosuite/prepare-publish", intercept_save)
    edit_section(controls, "Countries")
    expect(controls.locator("#editor")).to_have_js_property("inert", False)
    controls.locator("select[name=record]").select_option("sg")
    expect(controls.get_by_label("Chinese", exact=True)).to_have_count(0)
    expect(controls.get_by_label("Simplified Chinese", exact=True)).to_be_checked()
    expect(controls.get_by_label("Traditional Chinese", exact=True)).to_be_checked()
    expect(controls.get_by_label("English", exact=True)).to_be_checked()
    first_language = controls.get_by_label("Language visitors see first")
    expect(first_language).to_have_value("en")
    expect(first_language.locator("option")).to_have_text(["Simplified Chinese", "Traditional Chinese", "English"])
    country_actions = controls.locator(".form-actions")
    stage_box = country_actions.get_by_role("button", name="Stage Changes", exact=True).bounding_box()
    contact_box = country_actions.get_by_role("button", name="Country Contact Details", exact=True).bounding_box()
    assert contact_box["x"] > stage_box["x"] + stage_box["width"]
    assert abs(contact_box["y"] - stage_box["y"]) < 1
    controls.locator("select[name=record]").select_option("nz")
    expect(controls.locator("input[name=archived]")).to_be_checked()
    expect(controls.locator("select[name=redirect]")).to_have_value("sg")
    controls.locator("input[name=archived]").uncheck()
    expect(controls.locator("select[name=redirect]")).to_be_hidden()
    controls.get_by_label("French", exact=True).check()
    controls.get_by_label("Language visitors see first").select_option("fr")
    # A deleted building is still listed under Edit and can be brought back.
    controls.get_by_role("button", name="Stage Changes", exact=True).click()
    controls.get_by_role("dialog").get_by_role("button", name="Yes, make another").click()
    edit_section(controls, "Building listings")
    controls.get_by_role("button", name=re.compile("New Zealand")).click()
    controls.get_by_role("button", name=re.compile("^Auckland")).click()
    controls.get_by_role("button", name=re.compile("^Fixture Office.*bring back")).click()
    controls.get_by_role("dialog").get_by_role("button", name="Bring back").click()
    review_staged(controls)
    restored = change_row(controls, "Fixture Office")
    expect(restored).to_contain_text("restored")
    restored.get_by_role("button", name="Edit").click()
    controls.locator(".lf-tools").get_by_label("Select all").check()
    controls.get_by_role("button", name="Auto translate everything").click()
    expect(controls.locator("#message")).to_contain_text("Translations are ready to review")
    controls.locator('[data-field="review-locale"]').select_option("zh-sg")
    expect(controls.locator('[data-field="language-description"]')).to_have_value("译文")
    check_translation_layout(controls)
    controls.get_by_role("button", name="Preview change").click()
    expect(controls.frame_locator("iframe[title='Building on the Website']").locator("html")).to_have_attribute(
        "data-cms-office", "fixture-office", timeout=15000)
    expect(controls.get_by_label("Full Address", exact=True)).to_be_visible()
    controls.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(controls)
    expect(change_row(controls, "Fixture Office")).to_be_visible()
    expect(change_row(controls, "New Zealand")).to_be_visible()
    controls.get_by_role("button", name="Publish To Website").click()
    controls.get_by_role("dialog").get_by_role("button", name="Publish To Website", exact=True).click()
    expect(controls.locator("#message")).to_have_text("Regression test intercepted the write.")
    failed_field = controls.locator('[data-field="language-description"]')
    expect(failed_field).to_be_focused()
    expect(failed_field).to_have_attribute("aria-invalid", "true")
    expect(controls.locator('[data-field="review-locale"]')).to_have_value("zh-sg")
    no_overflow(controls)
    assert len(batches[-1]) == 2
    assert all("redirect" not in change["value"] for change in batches[-1])
    assert next(change["value"] for change in batches[-1] if change["category"] == "offices")["archived"] is False
    country = next(change["value"] for change in batches[-1] if change["category"] == "markets")
    assert country["defaultLanguage"] == "fr" and "fr" in country["languages"]
    markets = sign_in("S-SuperAdmin01", {"width": 1366, "height": 900})
    listed_section(markets, "Add", "Countries")
    markets.get_by_label("Choose a Country").select_option("gb")
    expect(markets.locator("select[name=currency]")).to_have_value("GBP")
    markets.close()
    # Add a building in a new country and state, stage it, then publish.
    adder = sign_in("S-SuperAdmin01", {"width": 1366, "height": 900})
    fixture_photo = Path(__file__).resolve().parents[2] / "workwise/img/blue-white/meeting-room.webp"
    adder.route("**/api/brands/ceosuite/map-matches", lambda route: route.fulfill(json={"matches": [
        {"label": "1 Collins Street, Melbourne", "lat": -37.8136, "lon": 144.9631},
        {"label": "1 Collins Street, Geelong", "lat": -38.1499, "lon": 144.3617}]}))
    added = []
    def intercept_add(route):
        added.append(route.request.post_data_json["changes"])
        route.fulfill(status=422, json={"error": "Add flow intercepted."})
    adder.route("**/api/brands/ceosuite/prepare-publish", intercept_add)
    with adder.expect_response(lambda response: response.url.endswith("/preview") and response.request.post_data_json.get("workspace") == "home") as home_response:
        adder.locator("[data-tab=home]").click()
    assert home_response.value.ok, home_response.value.json()
    current = adder.frame_locator("iframe[title='Current website preview']")
    country = adder.get_by_label("Country", exact=True)
    language = adder.get_by_label("Language", exact=True)
    reload_preview = adder.get_by_role("button", name="Refresh preview", exact=True)
    expect(country).to_have_value("sg", timeout=15000)
    expect(language).to_have_value("en-sg")
    expect(adder.locator('select[name="preview-page"]')).to_have_count(0)
    expect(adder.get_by_role("link", name="Open full preview", exact=True)).to_have_count(0)
    expect(current.locator("html")).to_have_attribute("data-locale", "en-sg")
    country.select_option("my")
    expect(language.locator("option")).to_have_count(2)
    assert language.locator("option").evaluate_all("options => options.map(option => option.value)") == ["ms-my", "en-my"]
    language.select_option("ms-my")
    expect(current.locator("html")).to_have_attribute("data-locale", "ms-my")
    expect(reload_preview).to_have_css("border-top-width", "0px")
    expect(reload_preview).to_have_css("color", "rgb(155, 48, 64)")
    assert reload_preview.evaluate("button => Math.abs(button.getBoundingClientRect().right - button.parentElement.getBoundingClientRect().right) < 2")
    with adder.expect_request(lambda request: request.url.endswith("/preview") and request.post_data_json.get("locale") == "ms-my"):
        reload_preview.click()
    expect(current.locator("html")).to_have_attribute("data-locale", "ms-my")
    country.select_option("sg")
    expect(language).to_have_value("en-sg")
    expect(current.locator("html")).to_have_attribute("data-locale", "en-sg", timeout=20000)
    expect(current.locator(".regional-sister-brand svg").first).to_be_visible(timeout=20000)
    expect(current.locator("button[aria-controls=regional-region]:visible img").first).not_to_have_js_property("naturalWidth", 0)
    shot(adder, "1-home")
    landing = adder.locator(".landing-settings")
    landing.locator("summary").click()
    expect(landing.get_by_role("link", name="https://workspace.test.invalid/en-sg/").first).to_be_visible()
    landing.get_by_label("Landing Country").select_option("hk")
    landing.get_by_label("Landing Language").select_option("zh-hk")
    expect(landing.get_by_role("link", name="https://workspace.test.invalid/zh-hk/")).to_have_attribute("href", "https://workspace.test.invalid/zh-hk/")
    landing.get_by_role("button", name="Stage Landing Page").click()
    landing_change = change_row(adder, "Default Landing Page")
    expect(landing_change).to_contain_text("/zh-hk/")
    expect(adder.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    expect(adder.locator("#message")).to_be_hidden()
    expect(adder.frame_locator("iframe[title='Website preview with staged changes']").locator("html")).to_have_attribute("data-locale", "zh-hk")
    landing_change.get_by_role("button", name="Delete", exact=True).click()
    adder.get_by_role("dialog").get_by_role("button", name="Delete", exact=True).click()
    expect(landing_change).to_have_count(0)
    listed_section(adder, "Add", "Building Listings")
    adder.get_by_label("Search countries").fill("austral")
    expect(adder.get_by_role("button", name=re.compile("Singapore"))).to_have_count(0)
    adder.locator(".lf-option").filter(has_text="Australia").click()
    adder.get_by_label("Search states").fill("vic")
    shot(adder, "2-states")
    adder.get_by_role("button", name=re.compile("Victoria")).click()
    expect(adder.get_by_role("heading", name="New building in Victoria")).to_be_visible()
    expect(adder.locator(".lf-section").filter(has_text="New country settings").get_by_text("AUD · Australian Dollar", exact=True)).to_be_visible()
    adder.get_by_role("button", name="Preview change").click()
    expect(adder.locator("#message")).to_have_text("Enter the full address.")
    expect(adder.get_by_label("Full address")).to_be_focused()
    address = adder.get_by_label("Full address")
    locate = adder.get_by_role("button", name="Find on map")
    full_address = "1 Collins Street, 21st Floor"
    address.fill(full_address)
    field_box, button_box = address.bounding_box(), locate.bounding_box()
    assert field_box["x"] + field_box["width"] < button_box["x"]
    assert abs(field_box["y"] + field_box["height"] - button_box["y"] - button_box["height"]) < 2
    # Playwright resizes the display too. Keep it within the CMS desktop size limit.
    adder.set_viewport_size({"width": 480, "height": 844})
    field_box, button_box = address.bounding_box(), locate.bounding_box()
    assert field_box["y"] + field_box["height"] < button_box["y"]
    assert button_box["x"] + button_box["width"] <= 480
    adder.set_viewport_size({"width": 1366, "height": 900})
    locate.click()
    expect(adder.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-37\.8136,144\.9631"))
    expect(address).to_have_value(full_address)
    adder.get_by_role("button", name="1 Collins Street, Geelong").click()
    expect(adder.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-38\.1499,144\.3617"))
    adder.get_by_label("Full address").fill("2 Collins Street")
    expect(adder.locator(".lf-map iframe")).to_have_count(0)
    adder.get_by_role("button", name="Preview change").click()
    expect(adder.locator("#message")).to_contain_text("Find the address on the map or enter latitude")
    adder.get_by_text("Enter coordinates manually").click()
    adder.get_by_label("Latitude", exact=True).fill("-91")
    adder.get_by_label("Longitude", exact=True).fill("144.3617")
    expect(adder.locator(".lf-map iframe")).to_have_count(0)
    adder.get_by_label("Latitude", exact=True).fill("-38.1499")
    expect(adder.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-38\.1499,144\.3617"))
    adder.get_by_label("Building name").fill("Collins Tower")
    adder.get_by_label("Short headline").fill("Offices on Collins Street")
    adder.get_by_label("Description", exact=True).fill("A test building in Melbourne.")
    adder.get_by_role("button", name="Preview change").click()
    expect(adder.locator("#message")).to_have_text("Add at least one exterior photo.")
    adder.get_by_label("+ Add exterior photos").set_input_files([
        {"name": name, "mimeType": "image/webp", "buffer": fixture_photo.read_bytes()}
        for name in ["front.webp", "side.webp"]])
    expect(adder.locator(".lf-photo")).to_have_count(2)
    exterior = adder.locator('[data-field="exterior"] img').evaluate_all("images => images.map(image => image.src.split('/').at(-1))")
    adder.get_by_label("+ Add interior photos").set_input_files(fixture_photo)
    expect(adder.locator(".lf-photo")).to_have_count(3)
    interior = adder.locator('[data-field="interior"] img').get_attribute("src").split("/")[-1]
    adder.get_by_role("button", name="Make main").click()
    services = adder.get_by_role("group", name="Services", exact=True)
    details = adder.get_by_role("group", name="Building Details", exact=True)
    services.get_by_label("Service Name", exact=True).fill("Hot desk")
    expect(adder.locator(".currency-prefix")).to_have_text("AUD · Australian Dollar")
    services.get_by_label("Price", exact=True).fill("450")
    adder.get_by_role("group", name="Facilities", exact=True).get_by_label("Facility", exact=True).fill("Lounge")
    expect(adder.get_by_label("Building Name", exact=True)).to_have_js_property("required", True)
    details.get_by_label("Bullet text", exact=True).fill("Access: 24-hour access")
    adder.get_by_role("button", name="Add Building Details Row").click()
    expect(details.get_by_label("Bullet text", exact=True)).to_have_count(2)
    details.get_by_label("Bullet text", exact=True).nth(1).fill("Parking: On-site parking")
    adder.get_by_label("Phone").fill("+61 3 9000 0000")
    expect(adder.locator("fieldset").filter(has_text="Australia").get_by_label("English", exact=True)).to_be_checked()
    shot(adder, "3-form")
    adder.get_by_role("button", name="Preview change").click()
    collins_website = adder.frame_locator("iframe[title='Building on the Website']")
    expect(collins_website.locator(".info-card li")).to_have_text(
        ["Access: 24-hour access", "Parking: On-site parking"], timeout=15000)
    expect(collins_website.locator(".price-card").filter(has_text="Hot desk")).to_contain_text("AUD 450")
    price = services.get_by_label("Price", exact=True)
    price.fill("")
    adder.get_by_role("button", name="Stage Changes", exact=True).click()
    expect(price).to_be_focused()
    expect(price).to_have_attribute("aria-invalid", "true")
    expect(adder.locator("#message")).to_have_text("Enter a price above zero for this service.")
    price.fill("450")
    adder.get_by_role("button", name="Preview change").click()
    shot(adder, "4-preview")
    adder.get_by_role("button", name="Back to editing").click()
    adder.get_by_label("Email", exact=True).fill("collins@test.invalid")
    adder.get_by_role("button", name="Preview change").click()
    expect(collins_website.locator(".loc-meta").first).to_contain_text("collins@test.invalid", timeout=15000)
    adder.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(adder)
    collins_change = change_row(adder, "Collins Tower")
    expect(collins_change).to_contain_text("added")
    expect(collins_change).to_contain_text("Building · new state Victoria · Australia")
    shot(adder, "5-staged")
    adder.get_by_role("button", name="Publish To Website").click()
    adder.get_by_role("dialog").get_by_role("button", name="Keep editing").click()
    assert not added
    adder.get_by_role("button", name="Publish To Website").click()
    adder.get_by_role("dialog").get_by_role("button", name="Publish To Website", exact=True).click()
    expect(adder.locator("#message")).to_have_text("Add flow intercepted.")
    batch = {change["category"]: change for change in added[-1]}
    assert batch["markets"]["id"] == "au" and batch["markets"]["value"]["currency"] == "AUD"
    office = batch["offices"]["value"]
    assert batch["offices"]["id"] == "collins-tower" and office["market"] == "au" and office["city"] == "Victoria"
    assert (office["lat"], office["lon"]) == (-38.1499, 144.3617)
    assert office["exterior"] == ["ceosuite/" + name for name in reversed(exterior)]
    assert office["photo"] == office["exterior"][0] and office["interior"] == ["ceosuite/" + interior]
    assert office["services"] == "Hot desk | AUD 450" and office["pricing"] == {"currency": "AUD", "mode": "auto", "amounts": [450]}
    assert office["amenities"] == "Lounge" and office["email"] == "collins@test.invalid"
    assert office["info"] == "Access: 24-hour access\nParking: On-site parking"
    listed_section(adder, "Delete", "Building Listings")
    adder.locator(".lf-option").filter(has_text="Singapore").click()
    adder.locator(".lf-option").filter(has_text="Singapore").click()
    adder.locator(".lf-option").filter(has_text="Centennial Tower").click()
    expect(adder.get_by_role("heading", name="Delete Centennial Tower?")).to_be_visible()
    expect(adder.get_by_label("Send visitors of its page to")).to_have_count(0)
    adder.get_by_role("button", name="Stage Changes", exact=True).click()
    expect(adder.get_by_role("dialog")).to_contain_text("Centennial Tower is staged for deletion.")
    review_staged(adder)
    expect(change_row(adder, "Centennial Tower")).to_contain_text("deleted")
    collins_change.get_by_role("button", name="Delete", exact=True).click()
    adder.get_by_role("dialog").get_by_role("button", name="Delete", exact=True).click()
    expect(collins_change).to_have_count(0)
    expect(change_row(adder, "Centennial Tower")).to_contain_text("deleted")

    listed_section(adder, "Edit", "Building Listings")
    adder.locator(".lf-option").filter(has_text="Malaysia").click()
    adder.locator(".lf-option").filter(has_text="Kuala Lumpur").click()
    adder.get_by_role("button", name=re.compile("^Menara Maxis 26th")).click()
    headline = "Menara Maxis text-only edit"
    adder.get_by_label("Short Headline", exact=True).fill(headline)
    with adder.expect_response(lambda response: response.url.endswith("/preview") and
                               response.request.post_data_json.get("changes")) as menara_preview:
        adder.get_by_role("button", name="Preview change").click()
    assert menara_preview.value.ok, menara_preview.value.json()
    menara_website = adder.frame_locator("iframe[title='Building on the Website']")
    expect(menara_website.locator("#ceo-location-detail h2.heading5-small").first).to_have_text(headline, timeout=15000)
    menara = next(change["value"] for change in menara_preview.value.request.post_data_json["changes"]
                  if change["id"] == "menara-maxis-26th")
    assert menara["headline"] == headline and "pricing" not in menara and "services" not in menara
    adder.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(adder)
    expect(change_row(adder, "Menara Maxis 26th")).to_contain_text("edited")
    no_overflow(adder)
    adder.close()
    edit_section(controls, "Other photos")
    expect(controls.locator("#editor")).to_have_js_property("inert", False)
    uploads = []
    def intercept_upload(route):
        uploads.append(route.request.method)
        route.fulfill(json={"key": "ceosuite/00000000-0000-4000-8000-000000000001.png"})
    controls.route("**/api/brands/ceosuite/media", intercept_upload)
    upload = controls.locator("input[type=file]")
    upload.set_input_files({"name": "bad.txt", "mimeType": "text/plain", "buffer": b"invalid"})
    expect(controls.locator("#message")).to_have_text("Choose a JPEG, PNG or WebP photo.")
    assert not uploads
    upload.set_input_files({"name": "large.png", "mimeType": "image/png", "buffer": b"x" * (8 * 1024 * 1024 + 1)})
    expect(controls.locator("#message")).to_have_text("Choose a photo up to 8 MB.")
    assert not uploads
    upload.set_input_files({"name": "photo.png", "mimeType": "image/png", "buffer": b"test upload payload"})
    expect(controls.locator("#message")).to_have_text("Photo ready. Select Stage Changes to review it.")
    expect(controls.locator("#unsaved")).to_be_visible()
    assert uploads == ["POST"]
    assert upload.input_value() == ""
    controls.close()

    content_editor = sign_in("S-SuperAdmin01", {"width": 1366, "height": 900})
    listed_section(content_editor, "Delete", "Client Logos")
    selected_logo = content_editor.locator(".action-preview-card img")
    expect(selected_logo).to_be_visible()
    expect(selected_logo).not_to_have_js_property("naturalWidth", 0)
    client_preview = content_editor.frame_locator("iframe[title='Preview Change']")
    expect(client_preview.locator(".ceo-client")).to_be_attached()
    pending_before_removal_preview = content_editor.locator("#unsaved").text_content()
    with content_editor.expect_response(lambda response: response.url.endswith("/preview") and
                                         response.request.post_data_json.get("changes")) as client_removal:
        content_editor.get_by_role("button", name="Preview Removal", exact=True).click()
    assert client_removal.value.ok
    assert client_removal.value.request.post_data_json["changes"][-1]["value"] == {"archived": True}
    assert content_editor.locator("#unsaved").text_content() == pending_before_removal_preview
    listed_section(content_editor, "Add", "FAQs")
    content_editor.get_by_label("Question", exact=True).fill("Where can I see the workspace?")
    content_editor.get_by_label("Answer", exact=True).fill("Choose a building to see available workspaces.")
    expect(content_editor.locator(".action-preview-card")).to_contain_text("Choose a building to see available workspaces.")
    expect(content_editor.locator(".form-actions")).to_have_css("position", "static")
    content_editor.get_by_role("button", name="Preview Change", exact=True).click()
    listed_preview = content_editor.frame_locator("iframe[title='Preview Change']")
    expect(listed_preview.locator(".faq-question").get_by_text("Where can I see the workspace?")).to_be_attached()
    content_editor.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(content_editor)
    expect(change_row(content_editor, "Where can I see the workspace?")).to_contain_text("FAQs")
    listed_section(content_editor, "Edit", "Home Showcase")
    expect(content_editor.get_by_label("Building", exact=True)).to_be_visible()
    expect(content_editor.get_by_label("Position", exact=True)).to_be_visible()
    expect(content_editor.locator(".listed-photo img")).not_to_have_js_property("naturalWidth", 0)
    content_editor.close()

    wise_editor = sign_in("SEO-User01", {"width": 390, "height": 844}, {"width": 1366, "height": 900})
    expect(wise_editor.locator("#staff-role")).to_have_text("SEO")
    action_home(wise_editor)
    wise_fixed = wise_editor.get_by_role("region", name="Individual Components")
    expect(wise_fixed.get_by_role("region", name="Good to Know").get_by_role("button", name="Stories & Ideas")).to_be_visible()
    expect(wise_fixed.get_by_role("button", name="Nan Fung Tower", exact=True)).to_have_count(0)
    listed_section(wise_editor, "Edit", "Workspace Listings")
    wise_editor.get_by_label("Workspace", exact=True).select_option("product/meeting-room.html")
    expect(wise_editor.get_by_label("Country", exact=True)).to_have_value("hk")
    expect(wise_editor.get_by_label("Language edition").locator("option")).to_have_count(3)
    expect(wise_editor.get_by_label("Language edition").locator('option[value="zh-hk"]')).to_have_text("Traditional Chinese")
    expect(wise_editor.locator("#editor")).to_have_js_property("inert", False, timeout=15000)
    wise_editor.locator("[data-tab=home]").click()
    expect(wise_editor.locator(".landing-settings")).to_have_count(0)
    expect(wise_editor.get_by_label("Country", exact=True)).to_have_value("hk")
    expect(wise_editor.get_by_label("Language", exact=True)).to_have_value("en-hk")
    expect(wise_editor.get_by_label("Language", exact=True).locator("option")).to_have_count(3)
    no_overflow(wise_editor)
    wise_mobile = wise_editor.frame_locator("iframe[title='Current website preview']")
    expect(wise_mobile.locator("html")).to_have_attribute("data-locale-ready", "true")
    workspace = wise_mobile.locator("#find-your-space")
    expect(workspace).to_have_attribute("data-phone-carousel", "")
    original_panel = workspace.locator("#ww-space-panel")
    original_title = original_panel.locator("[data-space-title]").text_content()
    workspace.get_by_role("button", name="Next workspace").click()
    expect(workspace.get_by_role("tab", name="Private offices")).to_have_attribute("aria-selected", "true")
    expect(original_panel).to_be_hidden()
    workspace.get_by_role("button", name="Previous workspace").click()
    expect(original_panel.locator("[data-space-title]")).to_have_text(original_title)
    edit_section(wise_editor, "Website pages")
    full_width_page_preview(wise_editor)
    wise_editor.get_by_role("button", name="Settings", exact=True).click()
    full_width_page_preview(wise_editor)
    private_offices = wise_editor.locator("details").filter(has_text="Home · Private Offices")
    private_offices.locator("summary").click()
    thumbnail = private_offices.locator("img")
    expect(thumbnail).not_to_have_js_property("naturalWidth", 0)
    photo_input = private_offices.get_by_label("Workspace Photo", exact=True)
    new_photo = Path(__file__).resolve().parents[2] / "workwise/img/blue-white/meeting-room.webp"
    photo_input.set_input_files(new_photo)
    expect(thumbnail).to_have_attribute("src", re.compile(r"/media/"))
    private_offices.get_by_role("button", name="Restore original photo").click()
    expect(thumbnail).to_have_attribute("src", re.compile(r"/workspace-photo/"))
    photo_input.set_input_files(new_photo)
    expect(thumbnail).to_have_attribute("src", re.compile(r"/media/"))
    private_offices.get_by_label("Photo Alternative Text", exact=True).fill("A meeting table and chairs")
    private_offices.get_by_label("Highlight 1", exact=True).fill("Furnished and ready")
    wise_editor.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(wise_editor)
    draft_home = wise_editor.frame_locator("iframe[title='Website preview with staged changes']")
    draft_home.get_by_role("button", name="Next workspace").click()
    private_photo = draft_home.locator('[role="tabpanel"]:visible [data-space-image]')
    expect(private_photo).to_have_attribute("src", re.compile(r"/shared/cms-media/workwise/"))
    expect(private_photo).to_have_attribute("alt", "A meeting table and chairs")
    private_photo.scroll_into_view_if_needed()
    expect(private_photo).not_to_have_js_property("naturalWidth", 0)
    expect(draft_home.locator('[role="tabpanel"]:visible [data-space-perks]')).to_contain_text("Furnished and ready")
    draft_home.get_by_role("button", name="Next workspace").click()
    expect(private_photo).to_have_attribute("src", re.compile(r"/meeting-room\.webp$"))
    draft_home.get_by_role("button", name="Previous workspace").click()
    expect(private_photo).to_have_attribute("alt", "A meeting table and chairs")
    wise_editor.locator("[data-tab=home]").click()
    locations = wise_mobile.locator(".ww-locations")
    expect(locations.locator(".ww-location-active")).to_be_visible()
    assert locations.locator(".ww-location-active").evaluate("card => Math.abs(card.offsetWidth / card.parentElement.clientWidth - .76) < .015")
    listed_section(wise_editor, "Add", "News Articles")
    wise_editor.get_by_label("Title", exact=True).fill("A Work Wise News Update")
    wise_editor.get_by_label("Display Date", exact=True).fill("2026-12-01")
    wise_editor.get_by_label("Article", exact=True).fill("Here is the latest Work Wise news.")
    wise_editor.get_by_role("button", name="Preview Change", exact=True).click()
    news_preview = wise_editor.frame_locator("iframe[title='Preview Change']")
    expect(news_preview.get_by_role("heading", name="A Work Wise News Update")).to_be_visible(timeout=15000)
    news_preview.locator("main a[data-article-back]").click()
    expect(news_preview.locator("main a.group").get_by_text("A Work Wise News Update")).to_be_visible(timeout=15000)
    wise_editor.get_by_role("button", name="Stage Changes", exact=True).click()
    review_staged(wise_editor)
    expect(change_row(wise_editor, "A Work Wise News Update")).to_contain_text("News Articles")
    listed_section(wise_editor, "Delete", "News Articles")
    expect(wise_editor.locator(".action-preview-card")).to_contain_text("A Work Wise News Update")
    wise_editor.get_by_role("button", name="Read Full Article", exact=True).click()
    expect(news_preview.get_by_role("heading", name="A Work Wise News Update")).to_be_visible(timeout=15000)
    wise_editor.get_by_role("button", name="Stage Removal", exact=True).click()
    wise_editor.get_by_role("dialog").get_by_role("button", name="Stage Removal", exact=True).click()
    review_staged(wise_editor)
    expect(change_row(wise_editor, "A Work Wise News Update")).to_have_count(0)
    listed_section(wise_editor, "Add", "Building Listings")
    expect(wise_editor.get_by_role("heading", name="New building in Hong Kong")).to_be_visible()
    expect(wise_editor.get_by_label("Search countries")).to_have_count(0)
    listed_section(wise_editor, "Delete", "Building Listings")
    expect(wise_editor.get_by_role("heading", name="Which building do you want to delete?")).to_be_visible()
    expect(wise_editor.get_by_label("Search countries")).to_have_count(0)
    wise_editor.locator(".lf-option").filter(has_text="Hong Kong Fixture").click()
    expect(wise_editor.get_by_role("heading", name="Delete Hong Kong Fixture?")).to_be_visible()
    wise_state = wise_editor.request.get(origin + "/api/brands/workwise/editor").json()
    wise_state["cloudTranslation"] = False
    wise_editor.route("**/api/brands/workwise/editor", lambda route: route.fulfill(json=wise_state))
    wise_editor.reload()
    edit_section(wise_editor, "Building listings")
    wise_editor.locator(".lf-option").filter(has_text="Hong Kong").click()
    wise_editor.locator(".lf-option").filter(has_text="Hong Kong").click()
    wise_editor.get_by_role("button", name=re.compile("^Hong Kong Fixture")).click()
    expect(wise_editor.get_by_label("Full address")).to_have_value("1 Test Street, Hong Kong")
    wise_editor.get_by_text("Check or edit each language").click()
    wise_editor.locator('[data-field="review-locale"]').select_option("zh-hk")
    expect(wise_editor.locator('[data-field="language-name"]')).to_have_value("香港測試辦公室")
    check_translation_layout(wise_editor)
    # Local language packs translate first; MyMemory covers what they cannot.
    wise_editor.evaluate("""window.Translator = {create: async () => ({
        translate: async text => "辦公室", destroy() {}
    })}""")
    wise_editor.locator('[data-field="language-description"]').fill("")
    wise_editor.get_by_role("button", name="Auto translate everything").click()
    expect(wise_editor.locator('[data-field="language-description"]')).to_have_value("辦公室")
    expect(wise_editor.locator('[data-field="language-name"]')).to_have_value("香港測試辦公室")
    wise_editor.evaluate("window.Translator = undefined")
    wise_editor.route("https://api.mymemory.translated.net/get?**", lambda route: route.fulfill(
        headers={"Access-Control-Allow-Origin":"*"}, json={"responseStatus":200,"responseData":{"translatedText":"會議室"}}))
    wise_editor.locator('[data-field="language-description"]').fill("")
    wise_editor.get_by_role("button", name="Auto translate everything").click()
    expect(wise_editor.locator('[data-field="language-description"]')).to_have_value("會議室")
    wise_editor.unroute("https://api.mymemory.translated.net/get?**")
    wise_editor.route("https://api.mymemory.translated.net/get?**", lambda route: route.fulfill(
        headers={"Access-Control-Allow-Origin":"*"}, status=429, json={"quotaFinished":True}))
    wise_editor.get_by_role("button", name="Retranslate selected editions").click()
    wise_editor.get_by_role("dialog").get_by_role("button", name="Retranslate", exact=True).click()
    expect(wise_editor.locator("#message")).to_contain_text("Translation unavailable")
    expect(wise_editor.locator('[data-field="language-description"]')).to_have_value("會議室")
    no_overflow(wise_editor)
    viewer = sign_in("V-Viewer01", {"width": 360, "height": 800}, {"width": 1366, "height": 900})
    expect(viewer.locator("#staff-role")).to_have_text("Viewer · Read only")
    expect(viewer.get_by_role("button", name="Publish To Website")).to_have_count(0)
    expect(viewer.locator(f'#content [name="{inputs["heading"]}"]')).to_have_js_property("readOnly", True)
    changes(viewer)
    viewer_table = viewer.get_by_role("table", name="Staged changes")
    expect(viewer_table.get_by_role("button", name="Delete", exact=True)).to_have_count(0)
    viewer_table.get_by_role("row").filter(has_text="Home page").locator("summary").click()
    expect(viewer_table).to_contain_text(inputs["english"])
    no_overflow(viewer)
    expect(viewer.get_by_role("heading", name="Deployment History")).to_be_visible()
    expect(viewer.get_by_label("History Source")).to_have_count(0)
    viewer.get_by_role("button", name="View Changes").first.click()
    expect(viewer.get_by_role("table", name="Version Content Changes")).to_be_visible()
    expect(viewer.get_by_role("button", name="Revert to This Version")).to_have_count(0)
    loading = []
    viewer.route("**/api/brands/ceosuite/editor", lambda route: loading.append(route))
    with viewer.expect_request("**/api/brands/ceosuite/editor"):
        viewer.reload()
    expect(viewer.locator("#brand")).to_have_js_property("disabled", True)
    expect(viewer.locator("#review-status")).to_have_text("Loading…")
    mask = viewer.get_by_role("dialog", name="Loading")
    expect(mask).to_contain_text("Loading...")
    assert mask.evaluate("element => element.matches(':modal')")
    viewer.keyboard.press("Escape")
    expect(mask).to_be_visible()
    assert len(loading) == 1
    loading.pop().continue_()
    expect(viewer.locator("#brand")).to_have_js_property("disabled", False, timeout=20000)
    expect(mask).to_be_hidden()
    expect(viewer.get_by_role("radio", name="CEO SUITE")).to_be_checked()
    viewer.get_by_role("radio", name="Work Wise").click()
    expect(viewer.locator("#delivery-steps")).to_have_attribute("data-phase", "editing")
    expect(viewer.locator("#delivery-complete")).to_be_hidden()
    expect(viewer.locator("html")).to_have_attribute("data-brand", "workwise")
    expect(viewer.get_by_role("radio", name="Work Wise")).to_be_checked()
    assert viewer.locator("body > header").evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(229, 232, 236)"
    assert viewer.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#175cd3"
    expect(viewer.locator("[data-tab=home]")).to_have_attribute("aria-current", "page")
    no_overflow(viewer)

    context = browser.new_context(reduced_motion="reduce")
    context.add_cookies([{"name": cookie_name, "value": cookie_value, "url": origin}])
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(error.stack or str(error)))
    context.route("https://**/*", lambda route: route.abort())

    def open_path(path):
        assert page.goto(origin + path, wait_until="domcontentloaded").status == 200
        page.evaluate("""() => {
          for (const intro of document.querySelectorAll('.workspace-intro button,.ww-intro button')) intro.click();
        }""")

    open_path("/en-nz/location/fixture-office/")
    expect(page.locator("main h1")).to_have_text("Auckland workspace")
    expect(page.locator("main")).to_contain_text("1 Test Street, Auckland")
    expect(page.locator("main iframe")).to_have_attribute("src", "https://maps.google.com/maps?q=-36.85,174.76&z=16&output=embed")
    assert "only-hong-kong" not in page.content()

    open_path("/workwise/en-hk/location/only-hong-kong/")
    expect(page.locator("main h1")).to_have_text("Hong Kong Fixture")
    assert "fixture-office" not in page.content()
    open_path("/workwise/zh-hk/location/only-hong-kong/")
    expect(page.locator("main")).to_contain_text("香港測試辦公室")
    assert page.goto(origin + "/workwise/en-sg/location/only-hong-kong/", wait_until="domcontentloaded").status == 404

    open_path("/en-sg/location-listing/?ceo_loc=auckland")
    expect(page.locator(".js-location-results h6").get_by_text("Fixture Office")).to_be_visible()
    expect(page.locator(".js-location-results")).to_contain_text("1 Test Street, Auckland")
    open_path("/workwise/en-hk/location-work-wise/")
    directory = page.locator("#office-locations")
    office_link = directory.get_by_role("link", name="View office at Hong Kong Fixture")
    expect(office_link).to_be_visible()
    expect(office_link).to_have_attribute("href", re.compile(r"/workwise/en-hk/location/only-hong-kong/$"))

    open_path("/en-sg/contact-us/")
    expect(page.locator("#guided-enquiry")).to_be_attached()
    assert page.locator('select[data-fill="locations"] option[value="Fixture Office"]').count()
    assert not page.locator('select[data-fill="locations"] option[value="Hong Kong Fixture"]').count()
    assert page.evaluate('window.CMSContactFor({location:"Fixture Office"}).email') == "nz@test.invalid"
    assert page.evaluate("""async () => {
      await window.Contact.ready;
      return window.Contact.urlFor('email','general',{location:'Fixture Office'});
    }""").startswith("mailto:nz@test.invalid?")
    expect(page.locator("footer a[href='https://www.instagram.com/cms-test/']").first).to_be_attached()

    for locale, copy in [("en-sg", inputs["english"]), ("zh-sg", inputs["chinese"])]:
        open_path("/" + locale + "/")
        expect(page.locator("#home-title[data-cms-copy]")).to_contain_text(copy)
        expect(page.locator("#regional-region a[data-locale='en-nz']")).to_contain_text("New Zealand")
        expect(page.locator("footer").get_by_text("New Zealand", exact=True).first).to_be_attached()
        state_link = page.locator("footer").get_by_role("link", name="Jurong East" if locale == "en-sg" else "裕廊东", exact=True)
        expect(state_link).to_have_count(1)
        expect(state_link).to_have_attribute("href", re.compile(rf"/{locale}/[^?]+\?.*ceo_state=Jurong\+East&ceo_market=sg$"))
        expect(page.locator("footer").get_by_role("link", name="Auckland", exact=True)).to_have_count(1)
        expect(page.locator("html")).to_have_attribute("data-locale-ready", "true")
        assert page.locator("footer .footer-our-locations-menu > ul").first.evaluate("""list => {
          const labels = [...list.children].map(row => row.textContent.trim());
          const collator = new Intl.Collator(document.documentElement.lang, {sensitivity:'base', numeric:true});
          return labels.every((label,index) => !index || collator.compare(labels[index-1],label)<=0);
        }""")
        expect(page.locator('#region-options-desktop a[href*="ceo_state=Jurong"]')).to_have_count(1)
        desktop_menu = page.locator('#region-options-desktop')
        expect(desktop_menu.locator('[data-column="left"] .location-menu-country').last).to_contain_text("Auckland")
        expect(desktop_menu.locator('[data-column="right"]')).not_to_contain_text("Auckland")
        expect(page.locator('#region-options-mobile .location-menu-country').last).to_contain_text("Auckland")
        globe = page.locator(".office-atlas").first
        pin = globe.get_by_role("button", name="Singapore Offices")
        expect(pin.locator("img")).to_have_attribute("src", origin + inputs["photo"])
        pin.evaluate("(el) => el.click()")
        building = globe.get_by_role("button", name="Centennial Tower", exact=True)
        expect(building).to_be_attached()
        building.evaluate("(el) => el.click()")
        expect(globe.locator(".atlas-building-popup img")).to_have_attribute("src", origin + inputs["photo"])
        if locale == "en-sg":
            state_link.click()
            directory = page.frame_locator('iframe[data-brand-view="ceosuite"]').locator(".js-location-results")
            expect(directory.get_by_text("Jurong Fixture", exact=True)).to_be_visible(timeout=15000)
            expect(directory.get_by_text("Fixture Office", exact=True)).to_be_hidden()
    print("CMS browser passed: three roles, mobile navigation, unsaved preview, diff, batched save, history, both brands and public preview routes.")
    assert not errors, errors
    browser.close()
