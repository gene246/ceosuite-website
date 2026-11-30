"""Browser acceptance for the editor and a staff-only draft preview."""
import json
import os
import re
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

    def sign_in(email, viewport):
        page = browser.new_page(viewport=viewport, reduced_motion="reduce")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.context.route("https://**/*", lambda route: route.abort())
        page.goto(origin + "/admin/")
        expect(page.get_by_role("heading", name="Staff sign in")).to_be_visible()
        assert page.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#772b35"
        expect(page.get_by_label("Password")).not_to_be_visible()
        page.get_by_role("button", name="Privacy Statement", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("necessary session cookie")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_role("button", name="Terms & Conditions", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("assigned permissions")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_label("Email").fill(email)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_role("button", name="Back", exact=True).click()
        expect(page.get_by_label("Email")).to_have_value(email)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
        page.get_by_role("button", name="Sign in").click()
        expect(page.get_by_role("navigation", name="Content categories")).to_be_visible()
        settings = page.get_by_role("button", name="Search settings and text list", exact=True)
        try:
            expect(settings).to_be_visible(timeout=10000)
            settings.evaluate("el => el.scrollIntoView({block:'center'})")
            settings.click(timeout=10000)
        except Exception as error:
            raise AssertionError(f"{error}\n{page.locator('#message').text_content()}\n{errors}") from error
        return page

    def no_overflow(page):
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

    editor = sign_in("ceosuite@test.invalid", {"width": 1366, "height": 900})
    expect(editor.locator("#staff-role")).to_have_text("Super")
    expect(editor.locator("html")).to_have_attribute("data-brand", "ceosuite")
    assert editor.locator("#content label .field-label").first.evaluate("el => getComputedStyle(el).textTransform") == "uppercase"
    assert editor.locator("#content select").first.evaluate("el => getComputedStyle(el).textTransform") == "none"
    expect(editor.get_by_role("button", name="Countries")).to_be_visible()
    no_overflow(editor)
    assert editor.locator("#content").evaluate("el => getComputedStyle(el).overflowY") == "visible"
    assert editor.locator("body").evaluate("el => getComputedStyle(el).overflowY") != "hidden"
    dialog = editor.get_by_role("dialog")
    expect(editor.get_by_role("link", name="View approval")).to_have_attribute("href", "https://github.com/example/site/pull/1")
    expect(editor.locator("#editor")).to_have_js_property("inert", False)
    expect(editor.get_by_label("Language edition")).to_have_value("en-sg")
    heading = editor.locator(f'#content [name="{inputs["heading"]}"]')
    try:
        expect(heading).to_be_attached()
    except AssertionError as error:
        fields = editor.locator("#content [name]").evaluate_all("els => els.slice(0, 10).map(el => [el.name, el.value])")
        raise AssertionError(f"{error}\n{editor.locator('#message').text_content()}\n{fields}\n{errors}") from error
    editor.get_by_role("button", name="Edit page visually", exact=True).click()
    visual = editor.frame_locator("iframe[title='Edit website text']")
    visual_text = visual.locator("#home-title [data-cms-field]").first
    expect(visual_text).to_have_attribute("contenteditable", "plaintext-only")
    visual_text.fill("Visual editor regression")
    expect(heading).to_have_value("Visual editor regression")
    picture = visual.locator("img[data-cms-photo]:visible").first
    original = picture.get_attribute("src")
    picture.evaluate("el => el.click()")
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
    editor.get_by_role("button", name="Search settings and text list", exact=True).click()
    heading.evaluate("el => { el.closest('details').open = true; }")
    new_copy = "Preview before saving in Chromium"
    heading.fill(new_copy)
    record = editor.locator("#content select[name=record]")
    expect(editor.locator("#content label:has(select[name=record]) .field-label")).to_have_text("Page")
    another = record.locator("option:not([value='index.html'])").first.get_attribute("value")
    record.select_option(another)
    expect(record).to_have_value(another)
    expect(editor.locator("#unsaved")).to_contain_text("1 item")
    expect(editor.locator("#editor")).to_have_js_property("inert", False)
    record.select_option("index.html")
    expect(heading).to_have_value(new_copy)
    writes = []
    editor.on("request", lambda request: writes.append(request.post_data_json) if request.url.endswith("/apply") else None)
    with editor.expect_popup() as review_tab:
        editor.get_by_role("button", name="Preview site", exact=True).click()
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
    editor.get_by_role("button", name="View changes").click()
    expect(dialog).to_contain_text(new_copy)
    dialog.get_by_role("button", name="Close").click()
    editor.route("**/cms-revision.json", lambda route: route.fulfill(json={"brands":{"ceosuite":
        editor.request.get(origin + "/api/brands/ceosuite/editor").json()["liveRevision"]}}))
    editor.get_by_role("button", name="Save changes").click()
    expect(editor.locator("#delivery")).to_contain_text("Live on the website")
    expect(editor.get_by_text("Changes saved. The progress bar confirms when they are live.")).to_be_visible()
    assert len(writes) == 1
    expect(heading).to_have_value(new_copy)
    editor.get_by_role("button", name="Version history").click()
    expect(editor.get_by_role("heading", name="Saved drafts")).to_be_visible()
    expect(editor.locator(".version-list time").first).to_have_attribute("datetime", re.compile(r"^2026-"))
    latest_home_edits = editor.locator(".version-list li").filter(has_text="Website pages · Home")
    latest_home_edits.nth(1).get_by_role("button", name="Compare").click()
    expect(dialog).to_contain_text(inputs["english"])
    dialog.get_by_role("button", name="Close").click()
    latest_home_edits.nth(1).get_by_role("button", name="Hide").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Hide this version from the list?")
    dialog.get_by_role("button", name="Cancel").click()
    expect(latest_home_edits).to_have_count(2)
    latest_home_edits.nth(1).get_by_role("button", name="Restore").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Review version to restore")
    dialog.get_by_role("button", name="Continue", exact=True).click()
    expect(dialog.locator("#dialog-title")).to_have_text("Restore this version to the draft?")
    dialog.get_by_role("button", name="Restore version").click()
    expect(editor.get_by_text("Version restored to the draft.")).to_be_visible()
    editor.get_by_role("button", name="Website pages", exact=True).click()
    expect(heading).to_have_value(inputs["english"])
    expect(editor.frame_locator("iframe[title='Edit website text']").locator("#home-title")).to_be_attached()
    preview.reload()
    expect(preview.frame_locator("iframe").locator("#home-title[data-cms-copy]")).to_contain_text(new_copy)
    preview.close()
    editor.get_by_role("button", name="Building listings").click()
    expect(editor.get_by_role("heading", name="What do you want to do?")).to_be_visible()
    editor.get_by_role("button", name=re.compile("^Edit a building")).click()
    editor.get_by_role("button", name=re.compile("^Fixture Office")).click()
    expect(editor.get_by_label("Full address")).to_have_value("1 Test Street, Auckland")
    expect(editor.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-36\.85,174\.76"))
    editor.get_by_role("button", name="← Home").click()
    editor.get_by_role("dialog").get_by_role("button", name="Leave").click()
    # Exercise the new controls without changing shared fixture drafts.
    controls = sign_in("ceosuite@test.invalid", {"width": 1366, "height": 900})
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
    controls.get_by_role("button", name="Building listings", exact=True).click()
    expect(controls.locator("#editor")).to_have_js_property("inert", False)
    # A removed building is listed separately and can be brought back.
    controls.get_by_role("button", name=re.compile("^Edit a building")).click()
    expect(controls.get_by_role("heading", name="Removed buildings")).to_be_visible()
    controls.get_by_role("button", name=re.compile("^Fixture Office")).click()
    controls.get_by_role("dialog").get_by_role("button", name="Bring back").click()
    expect(controls.locator(".lf-queued")).to_contain_text("Fixture Office")
    controls.locator(".lf-queued").get_by_role("button", name="Edit again").click()
    controls.route("**/api/brands/ceosuite/translate", lambda route: route.fulfill(json={
        "texts": ["译文" for _ in route.request.post_data_json["texts"]]
    }))
    controls.get_by_role("button", name=re.compile("Languages$")).click()
    controls.get_by_label("Select all languages").check()
    controls.get_by_role("button", name="Auto translate everything").click()
    expect(controls.locator("#message")).to_contain_text("editions are translated")
    controls.get_by_text("Review or edit the text of each language").click()
    controls.get_by_label("Language edition").select_option("zh-sg")
    expect(controls.locator('[data-field="language-description"]')).to_have_value("译文")
    controls.get_by_role("button", name="Preview", exact=True).click()
    expect(controls.locator(".lf-preview")).to_contain_text("Fixture Office")
    controls.get_by_role("button", name="Add to changes").click()
    expect(controls.locator(".lf-queued")).to_contain_text("Fixture Office")
    batches = []
    def intercept_save(route):
        batches.append(route.request.post_data_json["changes"])
        route.fulfill(status=422, json={"error": "Regression test intercepted the write.", "location": {"brand":"ceosuite","category":"offices","id":"fixture-office","edition":"zh-sg","field":"language-description"}})
    controls.route("**/api/brands/ceosuite/apply", intercept_save)
    controls.get_by_role("button", name="Countries", exact=True).click()
    controls.locator("select[name=record]").select_option("nz")
    expect(controls.locator("input[name=archived]")).to_be_checked()
    expect(controls.locator("select[name=redirect]")).to_have_value("sg")
    controls.locator("input[name=archived]").uncheck()
    expect(controls.locator("select[name=redirect]")).to_be_hidden()
    controls.get_by_label("French", exact=True).check()
    controls.get_by_label("Language visitors see first").select_option("fr")
    controls.get_by_role("button", name="Save changes", exact=True).click()
    expect(controls.locator("#message")).to_have_text("Regression test intercepted the write.")
    failed_field = controls.locator('[data-field="language-description"]')
    expect(failed_field).to_be_focused()
    expect(failed_field).to_have_attribute("aria-invalid", "true")
    expect(controls.get_by_label("Language edition")).to_have_value("zh-sg")
    for width in [360, 1366]:
        controls.set_viewport_size({"width": width, "height": 800})
        controls.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        assert controls.locator("#message").evaluate("""el => {
            const r=el.getBoundingClientRect(), y=r.top+r.height/2;
            return r.left>=0 && r.right<=innerWidth && y>0 && y<innerHeight &&
                document.elementFromPoint(r.left+r.width/2,y)===el;
        }""")
    assert len(batches[-1]) == 2
    assert all("redirect" not in change["value"] for change in batches[-1])
    country = next(change["value"] for change in batches[-1] if change["category"] == "markets")
    assert country["defaultLanguage"] == "fr" and "fr" in country["languages"]
    # Add a building in a new country through every step, then publish.
    adder = sign_in("ceosuite@test.invalid", {"width": 1366, "height": 900})
    keys = iter(f"ceosuite/00000000-0000-4000-8000-00000000001{n}.png" for n in range(10))
    adder.route("**/api/brands/ceosuite/media", lambda route: route.fulfill(json={"key": next(keys)}))
    adder.route("**/api/brands/ceosuite/media/*", lambda route: route.fulfill(content_type="image/png", body=b"png"))
    adder.route("**/api/brands/ceosuite/map-matches", lambda route: route.fulfill(json={"matches": [
        {"label": "1 Collins Street, Melbourne", "lat": -37.8136, "lon": 144.9631},
        {"label": "1 Collins Street, Geelong", "lat": -38.1499, "lon": 144.3617}]}))
    added = []
    def intercept_add(route):
        added.append(route.request.post_data_json["changes"])
        route.fulfill(status=422, json={"error": "Add flow intercepted."})
    adder.route("**/api/brands/ceosuite/apply", intercept_add)
    adder.get_by_role("button", name="Building listings", exact=True).click()
    shot(adder, "1-home")
    adder.get_by_role("button", name=re.compile("^Add a new building")).click()
    adder.get_by_role("button", name=re.compile("^New country")).click()
    adder.get_by_label("Country name").fill("Australia")
    adder.get_by_label(re.compile("^Two-letter country code")).fill("au")
    adder.get_by_label(re.compile("^Currency code")).fill("aud")
    adder.get_by_role("button", name="Continue", exact=True).click()
    expect(adder.get_by_role("heading", name="Basic details")).to_be_visible()
    adder.get_by_role("button", name="Continue", exact=True).click()
    expect(adder.locator("#message")).to_have_text("Enter the building name.")
    adder.get_by_label("Building name").fill("Collins Tower")
    adder.get_by_label("City or area").fill("Melbourne")
    adder.get_by_label("Short headline").fill("Offices on Collins Street")
    adder.get_by_label("Description", exact=True).fill("A test building in Melbourne.")
    adder.get_by_label("Full address").fill("1 Collins Street")
    adder.get_by_label("Full address").blur()
    expect(adder.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-37\.8136,144\.9631"))
    shot(adder, "2-basics")
    adder.get_by_role("button", name="1 Collins Street, Geelong").click()
    expect(adder.locator(".lf-map iframe")).to_have_attribute("src", re.compile(r"q=-38\.1499,144\.3617"))
    adder.get_by_role("button", name="Continue", exact=True).click()
    adder.get_by_role("button", name="Continue", exact=True).click()
    expect(adder.locator("#message")).to_have_text("Add at least one exterior photo.")
    adder.get_by_label("Add exterior photos").set_input_files([
        {"name": "front.png", "mimeType": "image/png", "buffer": b"front"},
        {"name": "side.png", "mimeType": "image/png", "buffer": b"side"}])
    expect(adder.locator(".lf-photo")).to_have_count(2)
    adder.get_by_label("Add interior photos").set_input_files({"name": "lounge.png", "mimeType": "image/png", "buffer": b"lounge"})
    shot(adder, "3-photos")
    adder.get_by_role("button", name="Make main").click()
    adder.get_by_role("button", name="Continue", exact=True).click()
    adder.get_by_role("button", name="+ Add service").click()
    adder.get_by_label("Service").fill("Hot desk")
    adder.get_by_role("button", name="+ Add facilitie").click()
    adder.get_by_label("Facility").fill("Lounge")
    adder.get_by_role("button", name="Continue", exact=True).click()
    expect(adder.get_by_label("Currency of these prices")).to_have_value("AUD")
    adder.get_by_label("Price in AUD").fill("450")
    adder.get_by_role("button", name="Continue", exact=True).click()
    adder.get_by_label("Phone").fill("+61 3 9000 0000")
    adder.get_by_role("button", name="Continue", exact=True).click()
    expect(adder.locator("fieldset").filter(has_text="Australia").get_by_label("English", exact=True)).to_be_checked()
    shot(adder, "4-languages")
    adder.get_by_role("button", name="Preview", exact=True).click()
    expect(adder.locator(".lf-preview")).to_contain_text("AUD 450")
    shot(adder, "5-preview")
    adder.locator(".lf-preview-section").filter(has_text="Contact").get_by_role("button", name="Edit").click()
    adder.get_by_label("Email", exact=True).fill("collins@test.invalid")
    adder.get_by_role("button", name=re.compile("Preview$")).click()
    expect(adder.locator(".lf-preview")).to_contain_text("collins@test.invalid")
    adder.get_by_role("button", name="Save and publish now").click()
    expect(adder.locator("#message")).to_have_text("Add flow intercepted.")
    batch = {change["category"]: change for change in added[-1]}
    assert batch["markets"]["id"] == "au" and batch["markets"]["value"]["currency"] == "AUD"
    office = batch["offices"]["value"]
    assert batch["offices"]["id"] == "collins-tower" and office["market"] == "au"
    assert (office["lat"], office["lon"]) == (-38.1499, 144.3617)
    assert office["exterior"] == ["ceosuite/00000000-0000-4000-8000-000000000011.png", "ceosuite/00000000-0000-4000-8000-000000000010.png"]
    assert office["photo"] == office["exterior"][0] and office["interior"] == ["ceosuite/00000000-0000-4000-8000-000000000012.png"]
    assert office["services"] == "Hot desk | AUD 450" and office["pricing"] == {"currency": "AUD", "mode": "auto", "amounts": [450]}
    assert office["amenities"] == "Lounge" and office["email"] == "collins@test.invalid"
    no_overflow(adder)
    adder.close()
    controls.get_by_role("button", name="Other photos", exact=True).click()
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
    expect(controls.locator("#message")).to_have_text("Photo ready. Save changes to apply it.")
    expect(controls.locator("#unsaved")).to_be_visible()
    assert uploads == ["POST"]
    assert upload.input_value() == ""
    controls.close()
    wise_editor = sign_in("workwise@test.invalid", {"width": 390, "height": 844})
    expect(wise_editor.locator("#staff-role")).to_have_text("SEO")
    expect(wise_editor.get_by_role("button", name="Building listings")).to_be_visible()
    expect(wise_editor.get_by_role("button", name="Countries")).to_have_count(0)
    with wise_editor.expect_popup() as wise_review:
        wise_editor.get_by_role("button", name="Preview site", exact=True).click()
    wise_preview = wise_review.value
    expect(wise_preview.locator("#review-frame")).to_be_visible()
    wise_preview.get_by_role("button", name="Mobile", exact=True).click()
    assert wise_preview.locator("#review-frame").evaluate("el => el.offsetWidth") == 390
    wise_mobile = wise_preview.frame_locator("iframe")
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
    locations = wise_mobile.locator(".ww-locations")
    expect(locations.locator(".ww-location-active")).to_be_visible()
    assert locations.locator(".ww-location-active").evaluate("card => Math.abs(card.offsetWidth / card.parentElement.clientWidth - .76) < .015")
    wise_preview.close()
    wise_state = wise_editor.request.get(origin + "/api/brands/workwise/editor").json()
    wise_state["cloudTranslation"] = False
    wise_editor.route("**/api/brands/workwise/editor", lambda route: route.fulfill(json=wise_state))
    wise_editor.reload()
    wise_editor.get_by_role("button", name="Building listings").click()
    wise_editor.get_by_role("button", name=re.compile("^Edit a building")).click()
    wise_editor.get_by_role("button", name=re.compile("^Hong Kong Fixture")).click()
    expect(wise_editor.get_by_label("Full address")).to_have_value("1 Test Street, Hong Kong")
    expect(wise_editor.get_by_label("City or area")).to_have_js_property("readOnly", True)
    wise_editor.get_by_role("button", name=re.compile("Languages$")).click()
    wise_editor.get_by_text("Review or edit the text of each language").click()
    wise_editor.get_by_label("Language edition").select_option("zh-hk")
    expect(wise_editor.locator('[data-field="language-name"]')).to_have_value("香港測試辦公室")
    # Local language packs translate first; MyMemory covers what they cannot.
    wise_editor.evaluate("""window.Translator = {create: async () => ({
        translate: async text => "辦公室", destroy() {}
    })}""")
    wise_editor.get_by_role("button", name="Auto translate everything").click()
    expect(wise_editor.locator('[data-field="language-description"]')).to_have_value("辦公室")
    wise_editor.evaluate("window.Translator = undefined")
    wise_editor.route("https://api.mymemory.translated.net/get?**", lambda route: route.fulfill(
        headers={"Access-Control-Allow-Origin":"*"}, json={"responseStatus":200,"responseData":{"translatedText":"會議室"}}))
    wise_editor.get_by_role("button", name="Auto translate everything").click()
    expect(wise_editor.locator('[data-field="language-description"]')).to_have_value("會議室")
    no_overflow(wise_editor)
    viewer = sign_in("viewer@test.invalid", {"width": 360, "height": 800})
    expect(viewer.locator("#staff-role")).to_have_text("Viewer · Read only")
    expect(viewer.get_by_role("button", name="Save changes")).to_have_count(0)
    expect(viewer.locator(f'#content [name="{inputs["heading"]}"]')).to_have_js_property("readOnly", True)
    viewer.get_by_role("button", name="View changes").click()
    expect(viewer.get_by_role("dialog")).to_contain_text(inputs["english"])
    assert viewer.get_by_role("dialog").evaluate("el => el.getBoundingClientRect().width <= window.innerWidth")
    assert viewer.get_by_role("dialog").locator(".diff-columns").first.evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length === 1")
    viewer.get_by_role("dialog").get_by_role("button", name="Close").click()
    viewer.get_by_role("button", name="Version history").click()
    expect(viewer.get_by_role("button", name="Compare").first).to_be_visible()
    expect(viewer.get_by_role("button", name="Restore", exact=True)).to_have_count(0)
    loading = []
    viewer.route("**/api/brands/ceosuite/editor", lambda route: loading.append(route))
    with viewer.expect_request("**/api/brands/ceosuite/editor"):
        viewer.reload()
    expect(viewer.locator("#brand")).to_be_disabled()
    expect(viewer.locator("#review-status")).to_have_text("Loading…")
    assert len(loading) == 1
    loading.pop().continue_()
    expect(viewer.locator("#brand")).to_be_enabled(timeout=20000)
    wise_revision = viewer.request.get(origin + "/api/brands/workwise/editor").json()["liveRevision"]
    viewer.route("**/cms-revision.json", lambda route: route.fulfill(json={"brands":{"workwise":wise_revision}}))
    viewer.locator("#brand").select_option("workwise")
    expect(viewer.locator("#delivery")).to_contain_text("Live on the website")
    assert viewer.evaluate("localStorage.getItem('cms-delivery-workwise')") is None
    expect(viewer.locator("html")).to_have_attribute("data-brand", "workwise")
    assert viewer.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#175cd3"
    expect(viewer.get_by_role("button", name="Building listings")).to_be_visible()
    no_overflow(viewer)

    context = browser.new_context(reduced_motion="reduce")
    context.add_cookies([{"name": cookie_name, "value": cookie_value, "url": origin}])
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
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
        globe = page.locator(".office-atlas").first
        pin = globe.get_by_role("button", name="Singapore Offices")
        expect(pin.locator("img")).to_have_attribute("src", origin + inputs["photo"])
        pin.evaluate("(el) => el.click()")
        building = globe.get_by_role("button", name="Centennial Tower", exact=True)
        expect(building).to_be_attached()
        building.evaluate("(el) => el.click()")
        expect(globe.locator(".atlas-building-popup img")).to_have_attribute("src", origin + inputs["photo"])
    print("CMS browser passed: three roles, mobile navigation, unsaved preview, diff, batched save, history, both brands and public preview routes.")
    assert not errors, errors
    browser.close()
