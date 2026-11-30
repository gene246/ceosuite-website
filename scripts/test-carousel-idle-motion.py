"""Verify looping phone carousels, the globe popup and the comparison layout."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
with sync_playwright() as p:
    engine = os.environ.get('TEST_BROWSER', 'chromium')
    browser = getattr(p, engine).launch()
    page = browser.new_page(**p.devices['iPhone 13' if engine == 'webkit' else 'Pixel 7'])
    page.set_viewport_size({'width': 320, 'height': 844})
    page.route('https://**/*', lambda route: route.abort())
    page.goto(BASE + '/en-sg/', wait_until='domcontentloaded')

    workspace = page.locator('.ceo-premium-workspace .swiper')
    active = workspace.locator('.swiper-slide-active')
    workspace.scroll_into_view_if_needed()
    start = int(active.get_attribute('data-swiper-slide-index'))
    for offset in range(1, 5):
        expect(active).to_have_attribute('data-swiper-slide-index', str((start+offset)%4), timeout=7000)

    featured = page.locator('.home-office-squeeze')
    featured.scroll_into_view_if_needed()
    for position in ('02 / 04', '03 / 04', '04 / 04', '01 / 04'):
        expect(featured.locator('.squeeze-count')).to_have_text(position, timeout=7000)

    orbit = page.locator('.company-photo-orbit')
    orbit.scroll_into_view_if_needed()
    photo_counter = orbit.locator('.orbit-counter')
    for position in ('02 / 03', '03 / 03', '01 / 03', '02 / 03'):
        expect(photo_counter).to_have_text(position, timeout=7000)

    stories = page.locator('.perspective-stories')
    stories.scroll_into_view_if_needed()
    counter = stories.get_by_role('status')
    expect(counter).not_to_have_text(counter.inner_text(), timeout=9000)
    stories.get_by_label('Next testimonial').tap()
    selected = counter.inner_text()
    page.wait_for_timeout(2200)
    expect(counter).to_have_text(selected)
    expect(counter).not_to_have_text(selected, timeout=5500)

    globe = page.locator('.atlas-map')
    globe.evaluate("""e => {
        e.scrollIntoView({block:'center', behavior:'instant'});
        window.scrollBy({top: innerHeight * .43, behavior:'instant'});
    }""")
    preview = globe.locator('.atlas-pin-preview')
    tip = preview.locator('.atlas-tooltip')
    expect(tip).to_have_css('opacity', '1', timeout=12000)
    assert tip.evaluate("""tip => {
        const r = tip.getBoundingClientRect(), viewport = window.visualViewport;
        return r.top >= viewport.offsetTop && r.bottom <= viewport.offsetTop + viewport.height;
    }"""), 'The automatic popup extends past the visible screen'
    label = preview.get_attribute('aria-label')
    city = preview.locator('strong').inner_text()
    first_pin = globe.get_by_role('button', name=label, exact=True)
    # The idle sway pauses under an open phone callout, so its pin stays put.
    before = first_pin.bounding_box()
    page.wait_for_timeout(1200)
    expect(first_pin).to_have_class('atlas-pin atlas-pin-preview')
    after = first_pin.bounding_box()
    assert all(abs(before[key] - after[key]) < .1 for key in before), (before, after)
    expect(globe.locator('.atlas-pin-preview').filter(has_not_text=city)
           .locator('.atlas-tooltip')).to_be_visible(timeout=10000)
    assert preview.get_attribute('aria-label') != label

    page.emulate_media(reduced_motion='reduce')
    expect(preview.locator('.atlas-tooltip')).to_be_hidden()
    globe.evaluate('e => e.scrollIntoView({block:"center", behavior:"instant"})')
    page.locator('.atlas-filter summary').tap()
    expect(page.locator('.atlas-value')).to_have_text('Country')
    page.locator('.atlas-filter summary').tap()

    pins = globe.locator('.atlas-pin:not([hidden])')
    # Nearby pins can overlap. Pick one whose center is available to touch.
    hit_index = pins.evaluate_all("""pins => pins.findIndex(pin => {
        const r = pin.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === pin;
    })""")
    assert hit_index >= 0
    pins.nth(hit_index).tap()
    popup = globe.locator('.atlas-touch-preview .atlas-tooltip')
    expect(popup).to_be_visible()
    assert popup.evaluate("""tip => {
        const r = tip.getBoundingClientRect();
        return tip.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 12)) &&
            tip.contains(document.elementFromPoint(r.x + r.width / 2, r.bottom - 12));
    }"""), 'The globe crop obscures the popup'
    popup.tap()
    expect(page.locator('.office-atlas')).to_have_attribute('data-phase', 'details')
    page.locator('.atlas-back').tap()
    expect(page.locator('.atlas-value')).to_have_text('Country')

    page.goto(BASE + '/en-sg/compare-plans/', wait_until='domcontentloaded')
    comparison = page.locator('.office-comparison')
    expect(comparison.locator('.oc-images')).to_have_css('display', 'grid')
    assert comparison.evaluate("""el => {
        const row = el.querySelector('.oc-images'), boxes = [...row.children].map(cell => {
            const image = cell.firstElementChild;
            return [cell.getBoundingClientRect(), image.getBoundingClientRect()];
        });
        return el.getBoundingClientRect().width >= innerWidth - 24 &&
            document.documentElement.scrollWidth <= innerWidth &&
            boxes.every(([cell, image]) => Math.abs(cell.width - image.width) < 1);
    }""")
    page.emulate_media(reduced_motion='no-preference')
    page.goto(BASE + '/workwise/en-hk/', wait_until='domcontentloaded')
    spaces = page.locator('#find-your-space')
    expect(page.locator('html')).to_have_attribute('data-locale-ready','true')
    spaces.locator('.ww-tabs').evaluate("tabs => tabs.scrollIntoView({block:'center',behavior:'instant'})")
    for name in ('Private offices', 'Meeting rooms', 'Virtual offices', 'Coworking'):
        expect(spaces.get_by_role('tab', name=name)).to_have_attribute('aria-selected', 'true', timeout=9000)
        expect(spaces.locator('.ww-space-panel:visible')).to_have_count(1)
    locations = page.locator('.ww-locations')
    locations.evaluate("rail => rail.scrollIntoView({block:'center',behavior:'instant'})")
    for name in ('Chinachem Tower', 'Nan Fung Tower'):
        active_office = locations.locator('.ww-location-active')
        expect(active_office.locator('h3')).to_have_text(name, timeout=9000)
        assert active_office.evaluate("card => Math.abs(card.offsetWidth / card.parentElement.clientWidth - .76) < .015")
    ribbon = page.locator('.ww-ribbon-loop')
    expect(ribbon).to_have_css('animation-iteration-count', 'infinite')
    page.emulate_media(reduced_motion='reduce')
    expect(ribbon).to_have_css('animation-name', 'none')

    browser.close()
    print(f'PASS {engine} phone carousel loops, globe previews, tap-through and comparison width')
