"""Solid button regressions: routes, state, reveal motion and brand isolation.

Run against npm run dev; TEST_BASE_URL can select another local server.
"""
import os
import re
from playwright.sync_api import sync_playwright, expect, TimeoutError as PlaywrightTimeout

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROUTES = ('index.html', 'office-services.html', 'conference-facilities.html',
          'our-brands.html', 'frequently-asked-questions.html', 'location/centennial-tower.html')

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
    for width in (320, 768, 1440):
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
            assert not page.evaluate("performance.getEntriesByType('resource').some(e=>/reference-glass|liquid-metal-button|liquid-reference-button/.test(e.name))")
        assert not errors, errors
        print('PASS responsive solid buttons', width, flush=True)
        page.close()

    page = browser.new_page(viewport={'width':1440,'height':1000}, reduced_motion='no-preference')
    visit(page, 'ceosuite/index.html')
    expect(page.locator('.atlas-back')).not_to_be_visible()
    # Use a stationary action, independent of the homepage card entrance motion.
    visit(page, 'ceosuite/services.html')
    action = page.locator('.service-hero-explore').first
    action.scroll_into_view_if_needed()
    page.mouse.move(0, 0)
    page.wait_for_timeout(800)
    before = action.bounding_box()
    action.hover()
    # Sample a rendered intermediate frame rather than assuming the browser
    # has painted within 100ms while other page animations are initializing.
    page.wait_for_function("""()=>{
      const clip=getComputedStyle(document.querySelector('.service-hero-explore'),'::before').clipPath;
      const radius=Number(clip.match(/circle\\(([\\d.]+)/)?.[1]);
      return radius>0 && radius<150;
    }""", timeout=2000)
    page.wait_for_timeout(500)
    assert action.evaluate("e=>getComputedStyle(e,'::before').clipPath") == 'circle(150% at 50% 50%)'
    assert action.evaluate('e=>getComputedStyle(e).color') == 'rgb(255, 252, 247)'
    after = action.bounding_box()
    assert all(abs(before[k]-after[k]) < 1 for k in ('width','height')), (before, after)
    page.mouse.move(0, 0)
    page.wait_for_function("getComputedStyle(document.querySelector('.service-hero-explore'),'::before').clipPath === 'circle(0% at 50% 50%)'", timeout=2000)
    assert action.evaluate("e=>getComputedStyle(e,'::before').clipPath") == 'circle(0% at 50% 50%)'
    page.emulate_media(reduced_motion='reduce')
    assert action.evaluate("e=>getComputedStyle(e,'::before').transitionDuration") == '0s'
    primary = page.locator('main .ceo-button[data-ceo-button="primary"]').first
    primary.focus()
    assert primary.evaluate('e=>getComputedStyle(e).outlineStyle') == 'solid'
    assert primary.get_attribute('href')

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
