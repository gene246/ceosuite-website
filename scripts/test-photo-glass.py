"""Photo overlays: persistent office links, reflection motion and route reuse."""
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [320, 390, 768, 1440]:
        page = browser.new_page(viewport={'width':width, 'height':900}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ['ceosuite/serviced-office.html', 'ceosuite/office-services.html', 'ceosuite/index.html', 'workwise/locations.html', 'workwise/index.html']:
            page.goto(f'{BASE}/{route}', wait_until='domcontentloaded')
            page.wait_for_selector('.photo-glass', state='attached')
            page.wait_for_timeout(250)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (route,width)
            surfaces = page.locator('.photo-glass')
            assert surfaces.evaluate_all('(es)=>es.every(e=>e.querySelectorAll(":scope > .photo-glass-light").length===1)')
            assert surfaces.evaluate_all('(es)=>es.every(e=>getComputedStyle(e.querySelector(".photo-glass-light")).transform==="none")')
            if page.locator('.office-arc').count():
                page.locator('.office-arc').scroll_into_view_if_needed()
                assert page.locator('.arc-card').evaluate_all('''cards=>cards.every(card=>{
                  const r=card.getBoundingClientRect();
                  if(r.left<0||r.right>innerWidth||getComputedStyle(card).visibility==='hidden')return true;
                  const link=card.querySelector('a');
                  return getComputedStyle(link).visibility==='visible'&&getComputedStyle(link).pointerEvents==='auto'&&link.tabIndex===0;
                })'''), (route,width)
            if page.locator('.office-squeeze:not(.home-office-squeeze)').count():
                assert page.locator('.squeeze-strip.liquid-reference-link').count() == 0, 'Carousel photo hit areas must not become glass CTAs'
                assert page.locator('.squeeze-caption a.liquid-metal-link').count() > 0
                page.locator('.office-squeeze').scroll_into_view_if_needed()
                assert page.locator('.squeeze-caption').evaluate_all('(es)=>es.every(e=>!e.inert&&getComputedStyle(e).visibility==="visible"&&getComputedStyle(e).opacity==="1")')
                for link in page.locator('.squeeze-caption a').all():
                    link.scroll_into_view_if_needed()
                    expect(link).to_be_visible()
                if width < 680:
                    track = page.locator('.squeeze-track')
                    assert track.evaluate('e=>e.scrollWidth>e.clientWidth')
            print('PASS glass, reduced motion and links',width,route,flush=True)
        assert not errors, errors
        page.close()

    page = browser.new_page(viewport={'width':1440,'height':1000})
    page.goto(f'{BASE}/ceosuite/serviced-office.html')
    page.wait_for_function('!document.querySelector(".workspace-intro")')
    page.locator('.office-arc').scroll_into_view_if_needed()
    card = page.locator('.arc-card').first
    light = card.locator('.photo-glass-light')
    before = light.get_attribute('style')
    page.get_by_role('button',name='Next office',exact=True).click()
    page.wait_for_timeout(700)
    assert before != light.get_attribute('style'), 'Reflection must follow carousel motion'
    page.emulate_media(reduced_motion='reduce')
    expect(light).to_have_css('transform','none')
    page.get_by_role('button',name='Next office',exact=True).click()
    expect(light).to_have_css('transform','none')
    # Select a fully visible, non-centred link and exercise its real destination.
    link = None
    for candidate in page.locator('.arc-card:not(.arc-active) a').all():
        rect = candidate.bounding_box()
        if candidate.is_visible() and rect and 0 < rect['x'] < 1200:
            link = candidate
            break
    assert link
    destination = urlparse(link.get_attribute('href')).path
    link.click()
    page.wait_for_url('**'+destination)
    print('PASS moving reflection and non-centred office destination',flush=True)
    browser.close()
