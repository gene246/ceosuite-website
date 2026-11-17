"""Solid button regressions: routes, state, reveal motion and brand isolation.

Run against npm run dev; TEST_BASE_URL can select another local server.
"""
import os
import re
from playwright.sync_api import sync_playwright, expect, TimeoutError as PlaywrightTimeout

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROUTES = ('index.html', 'office-services.html', 'conference-facilities.html',
          'serviced-office.html', 'co-working.html', 'virtual-offices.html', 'services.html',
          'about-us.html', 'our-brands.html', 'frequently-asked-questions.html',
          'blog.html', 'news.html', 'careers.html', 'partner-page.html', 'contact-us.html',
          'compare-plans.html', 'locations.html', 'location/centennial-tower.html')

def visit(page, route):
    page.goto(f'{BASE}/{route}', wait_until='domcontentloaded')
    page.wait_for_timeout(900)
    skip = page.get_by_role('button', name='Skip Intro')
    if skip.is_visible():
        try:
            skip.click(force=True, timeout=1500)
        except PlaywrightTimeout:
            # The intro may finish and remove its control between these calls.
            expect(skip).not_to_be_visible(timeout=10000)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (() if os.environ.get('TEST_INTERACTIONS_ONLY') else (320, 768, 1440)):
        page = browser.new_page(viewport={'width':width, 'height':950}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ROUTES:
            visit(page, 'ceosuite/' + route)
            page.locator('.ceo-button').first.wait_for(state='attached')
            assert page.locator('.glass-button-wrap,.liquid-metal-link,.liquid-reference-host').count() == 0
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, route)
            problems = page.locator('.ceo-button').evaluate_all('''es=>es.filter(e=>e.checkVisibility()).flatMap(e=>{
              const s=getComputedStyle(e), label=e.querySelector(':scope > .ceo-button__label');
              const bad=s.backdropFilter!=='none'||s.backgroundImage!=='none'||s.color===s.backgroundColor||
                !label||getComputedStyle(label).color!==s.color||e.querySelector('.ceo-button__label .ceo-button__label');
              return bad?[e.textContent.trim()]:[];
            })''')
            assert not problems, (width, route, problems)
            controls = page.locator('.swiper-button-prev,.swiper-button-next,.arc-controls button,.squeeze-nav button,.stagger-controls button,.orbit-controls button,.listing-photo-controls button')
            assert controls.evaluate_all("""es=>es.every(e=>e.classList.contains('ceo-carousel-control'))"""), (width, route, 'unenhanced control')
            spotlights = page.locator('[data-premium-spotlight]')
            assert spotlights.evaluate_all("""es=>es.every(e=>
              !e.closest('.swiper,.swiper-slide,[aria-roledescription="carousel"],.office-arc,.stagger-stories,.orbit-gallery') &&
              e.querySelectorAll(':scope > .premium-spotlight').length===1
            )"""), (width, route, 'spotlight in carousel or duplicate')
            assert page.locator('.ceo-button--flow').evaluate_all("""es=>es.every(e=>
              e.querySelectorAll(':scope > .ceo-button__flow-arrow').length===2 &&
              getComputedStyle(e,'::before').display!=='none'
            )"""), (width, route, 'missing flow layers')
            assert not page.evaluate("performance.getEntriesByType('resource').some(e=>/reference-glass|liquid-metal-button|liquid-reference-button/.test(e.name))")
        assert not errors, errors
        print('PASS responsive solid buttons', width, flush=True)
        page.close()

    page = browser.new_page(viewport={'width':1440,'height':1000}, reduced_motion='no-preference')
    visit(page, 'ceosuite/index.html')
    expect(page.locator('.atlas-back')).not_to_be_visible()
    # Use a stationary action, independent of the homepage card entrance motion.
    visit(page, 'ceosuite/index.html')
    action = page.locator('.flow-wise-link').first
    action.scroll_into_view_if_needed()
    page.mouse.move(0, 0)
    page.wait_for_timeout(800)
    before = action.bounding_box()
    action.hover()
    # Verify the rendered end state and motion settings without racing one frame.
    page.wait_for_timeout(750)
    assert action.evaluate("e=>getComputedStyle(e,'::before').transitionDuration") != '0s'
    assert action.evaluate("e=>getComputedStyle(e,'::before').clipPath") == 'circle(150% at 50% 50%)'
    assert action.evaluate('e=>getComputedStyle(e).color') == 'rgb(255, 255, 255)'
    after = action.bounding_box()
    assert 1.015 < after['width'] / before['width'] < 1.04, (before, after)
    page.mouse.move(0, 0)
    page.wait_for_function("getComputedStyle(document.querySelector('.flow-wise-link'),'::before').clipPath === 'circle(0% at 50% 50%)'", timeout=2000)
    assert action.evaluate("e=>getComputedStyle(e,'::before').clipPath") == 'circle(0% at 50% 50%)'
    page.emulate_media(reduced_motion='reduce')
    assert action.evaluate("e=>getComputedStyle(e,'::before').transitionDuration") == '0s'
    primary = page.locator('main .ceo-button[data-ceo-button="primary"]').first
    page.keyboard.press('Tab')
    primary.focus()
    assert primary.evaluate('e=>getComputedStyle(e).outlineStyle') == 'solid'
    assert primary.get_attribute('href')

    visit(page, 'ceosuite/index.html')
    page.emulate_media(reduced_motion='no-preference')
    for selector in ('.squeeze-nav', '.orbit-controls', '.stagger-controls'):
        controls = page.locator(selector)
        count_before = controls.inner_text()
        next_button = controls.locator('button').last
        next_button.click()
        page.wait_for_timeout(700)
        assert controls.inner_text() != count_before, selector
        assert next_button.evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgb(84, 32, 42)'
        page.keyboard.press('Tab')
        next_button.focus()
        assert next_button.evaluate('e=>getComputedStyle(e).outlineStyle') == 'solid'
        box = next_button.bounding_box()
        page.mouse.move(box['x'] + box['width']/2, box['y'] + box['height']/2)
        page.mouse.down()
        page.wait_for_timeout(350)
        assert float(next_button.evaluate('e=>getComputedStyle(e).scale')) < 1
        page.mouse.up()

    visit(page, 'ceosuite/conference-facilities.html')
    card = page.locator('.ceo-choose-perfect-meeting-plan [data-premium-spotlight]').first
    card.hover(position={'x':110,'y':140})
    page.wait_for_timeout(400)
    assert card.evaluate("e=>getComputedStyle(e).borderTopColor") == 'rgb(119, 43, 53)'
    assert card.evaluate("e=>getComputedStyle(e).overflow") == 'hidden'
    assert card.locator(':scope > .premium-spotlight').evaluate("e=>getComputedStyle(e).opacity") == '1'
    assert card.evaluate("e=>e.style.getPropertyValue('--spotlight-x')") != ''
    page.emulate_media(reduced_motion='reduce')
    assert card.locator(':scope > .premium-spotlight').evaluate("e=>getComputedStyle(e).transitionDuration") == '0s'
    page.emulate_media(reduced_motion='no-preference')

    visit(page, 'ceosuite/frequently-asked-questions.html')
    tab = page.locator('.faq-tab').nth(1)
    tab.click()
    expect(tab).to_have_class(re.compile(r'\bactive\b'))
    visit(page, 'ceosuite/contact-us.html#enquiry')
    page.get_by_role('button', name='Book a Tour', exact=False).first.click()
    page.locator('#guided-enquiry .ceo-button').filter(has_text='Back').click()
    expect(page.get_by_role('button', name='Book a Tour', exact=False).first).to_be_visible()
    visit(page, 'workwise/index.html')
    assert page.locator('.ceo-button').count() == 0
    print('PASS reveal, keyboard, reduced motion, FAQ, enquiry and brand isolation', flush=True)
    browser.close()
