"""Check rendered glass, legibility and card geometry against root Live Server."""
import os
from playwright.sync_api import sync_playwright

os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1'
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [1920, 1440, 390, 320]:
        page = browser.new_page(viewport={'width':width,'height':1000}, reduced_motion='reduce')
        page.goto('http://127.0.0.1:5500/ceosuite/', wait_until='domcontentloaded')
        cards = page.locator('.ceo-premium-workspace a.group')
        card = cards.first
        card.scroll_into_view_if_needed()
        page.wait_for_timeout(650)
        heights = cards.evaluate_all('es=>es.map(e=>e.offsetHeight)')
        assert len(set(heights)) == 1
        assert card.locator('h6').evaluate('e=>getComputedStyle(e).color') == 'rgb(27, 35, 41)'
        assert card.locator('.workspace-audience').evaluate('e=>getComputedStyle(e).color') == 'rgb(48, 60, 70)'
        surface = card.locator('.workspace-card-details')
        assert surface.evaluate('e=>getComputedStyle(e).backdropFilter').startswith('blur(22px)')
        # Original office photos stay crisp; translucent bodies refract the
        # moving architectural backdrop rather than duplicate the photograph.
        for item in cards.all():
            image=item.locator('img').first
            assert image.evaluate('e=>e.complete && e.naturalWidth>0')
            assert page.request.get(image.evaluate('e=>e.src')).ok
        assert card.evaluate('e=>getComputedStyle(e).backdropFilter').startswith('blur(22px)')
        if width >= 1024:
            # Swiper's margins already provide gutters; CSS gap must not clip card 4.
            bounds = cards.last.bounding_box()
            assert bounds['x'] + bounds['width'] <= width
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width == 1440:
            # Exercise the actual reflective surface, not just a token value.
            page.emulate_media(reduced_motion='no-preference')
            card.hover()
            page.wait_for_timeout(650)
            assert card.locator('.architectural-reflection').evaluate('e=>Number(getComputedStyle(e,"::before").opacity)')>.4
            card.hover()
            assert card.locator('h6').evaluate('e=>getComputedStyle(e).color') == 'rgb(27, 35, 41)'
            assert card.locator('.workspace-price').evaluate('e=>getComputedStyle(e).getPropertyValue("--brand").trim()') == '#202a32'
        print('PASS',width,'rendered glass, text contrast, equal heights and bounds',flush=True)
        page.close()
    browser.close()
