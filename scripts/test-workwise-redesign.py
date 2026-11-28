"""Work Wise brand, responsive routes and user journeys. No messages are sent."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('WORKWISE_BASE_URL', 'http://127.0.0.1:8080/').rstrip('/') + '/'
ROOT = Path(__file__).resolve().parents[1]


def finish_enquiry(page):
    flow = page.locator('.enquiry-flow')
    expect(flow).to_be_visible()
    for _ in range(24):
        step = flow.get_attribute('data-step')
        if step == 'review':
            expect(flow.locator('.ef-review')).to_be_visible()
            return
        choices = flow.locator('.ef-choice:not(:disabled)')
        if choices.count():
            if step == 'duration':
                choices.filter(has_text='Full Day').click()
            elif step == 'location' and choices.filter(has_text='Nan Fung Tower').count():
                choices.filter(has_text='Nan Fung Tower').click()
            else:
                choices.first.click()
            continue
        days = flow.locator('.ef-day:not(:disabled)')
        if days.count():
            days.first.click()
            if flow.get_attribute('data-step') != step:
                continue
        for control in flow.locator('input:visible,textarea:visible').all():
            kind = control.get_attribute('type')
            name = control.get_attribute('name')
            value = {'number':'2','email':'preview@example.com','tel':'12345678','time':'10:30','date':'2027-01-20'}.get(kind,'Preview Visitor')
            if name == 'endTime': value = '12:30'
            control.fill(value)
        next_button = flow.locator('.ef-footer .ef-primary')
        assert next_button.count(), f'No next action at {step}'
        next_button.click()
    raise AssertionError('Enquiry did not reach review: ' + str(flow.get_attribute('data-step')))


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440, 768, 390, 320):
        context = browser.new_context(viewport={'width':width,'height':900}, reduced_motion='reduce')
        # The local experience must work without external tracking or hosted media.
        context.route('https://**/*', lambda route: route.abort())
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('response', lambda response: errors.append(f'{response.status} {response.url}') if response.url.startswith(BASE) and response.status >= 400 else None)
        glass_requests = []
        glass_modules = ('photo-glass.js','card-glass.js','reference-glass.js','architectural-glass.js','liquid-accordion.js')
        page.on('request', lambda request: glass_requests.append(request.url) if request.url.split('/')[-1] in glass_modules else None)
        files = sorted(p for p in (ROOT/'workwise').rglob('*.html') if 'partials' not in p.parts)
        for path in files:
            page.goto(BASE + path.relative_to(ROOT).as_posix())
            expect(page.locator('.ww-header')).to_be_visible()
            page.wait_for_timeout(120)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'{width}: {path.name} overflows'
            assert page.locator('html').get_attribute('data-theme') == 'wise', path
            # SVG pointer focus must never draw a box around the transparent glyph cell.
            glyph=page.locator('.ww-footer [aria-label="Animate letter I"]')
            expect(glyph).to_be_attached()
            glyph.click()
            assert glyph.evaluate("e=>getComputedStyle(e).outlineStyle")=='none', path
            assert page.locator('.photo-glass-light,.liquid-card-surface,.accordion-water,.liquid-reference-host').count() == 0, path
            if path.name == 'spaces.html':
                expect(page.locator('.ww-directory-card')).to_have_count(4)
                rows = page.locator('.ww-directory-card').evaluate_all('cards=>cards.map(e=>({x:e.offsetLeft,y:e.offsetTop,h:e.offsetHeight}))')
                assert (rows[0]['y'] == rows[1]['y']) == (width > 700), rows
                assert page.locator('.ww-directory-price').evaluate_all("prices=>prices.every(e=>getComputedStyle(e).color==='rgb(41, 36, 106)')")
        assert not glass_requests, glass_requests
        print(f'PASS {width}px: {len(files)} Work Wise routes, brand chrome, no horizontal overflow', flush=True)

        page.goto(BASE+'workwise/')
        for key, rate in (('private-offices','HKD 185/HR'),('meeting-room','HKD 380/HR'),('virtual-office','HKD 438/M'),('coworking','HKD 39/HR')):
            page.locator(f'[data-space-tab="{key}"]').click()
            expect(page.locator('[data-space-price]')).to_have_text(rate)
            expect(page.locator('[data-space-link]')).to_have_attribute('href', BASE+'workwise/'+key+'.html')
            assert page.locator('[data-space-image]').evaluate('(img)=>img.complete ? img.naturalWidth > 0 : true')
        page.locator('[data-space-tab="coworking"]').focus()
        page.keyboard.press('ArrowRight')
        expect(page.locator('[data-space-tab="private-offices"]')).to_be_focused()
        expect(page.locator('[data-space-tab="private-offices"]')).to_have_attribute('aria-selected','true')
        page.locator('.ww-faqs summary').first.click()
        expect(page.locator('.ww-faqs details').first).to_have_attribute('open','')
        if width <= 850:
            page.get_by_role('button',name='Open menu',exact=True).click()
            expect(page.locator('.ww-nav')).to_be_visible()
            page.locator('.ww-nav summary').first.click()
            expect(page.locator('.ww-nav-panel').first).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('.ww-nav summary').first).to_be_focused()
            page.keyboard.press('Escape')
            expect(page.get_by_role('button',name='Open menu',exact=True)).to_be_focused()
        else:
            page.locator('.ww-nav summary').first.hover()
            expect(page.locator('.ww-nav-panel').first).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('.ww-nav summary').first).to_be_focused()

        # A product link uses the existing seamless route to the guided booking flow.
        page.goto(BASE+'workwise/product/coworking-zone.html')
        page.locator('.workwise-shop-actions a').first.click()
        expect(page.locator('.enquiry-flow')).to_be_visible()
        expect(page.locator('.ww-header')).to_be_visible()
        finish_enquiry(page)
        expect(page.locator('.ef-review')).to_contain_text('Coworking')
        expect(page.locator('.ef-review')).to_contain_text('Nan Fung')
        expect(page.locator('.ef-estimate')).to_contain_text('HKD 312')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        page.goto(BASE+'workwise/get-in-touch.html?type=general')
        finish_enquiry(page)
        page.goto(BASE+'workwise/location/nan-fung-tower.html')
        page.locator('main a[href*="type=tour"]').first.click()
        expect(page.locator('.enquiry-flow')).to_be_visible()
        expect(page.locator('.ww-header')).to_be_visible()
        finish_enquiry(page)
        expect(page.locator('.ef-review')).to_contain_text('Nan Fung Tower')
        page.goto(BASE+'workwise/faqs.html')
        question=page.locator('.faq-question[aria-expanded=false]:visible').first
        target=question.get_attribute('aria-controls')
        question.press('Enter')
        expect(page.locator('#'+target)).to_be_visible()
        assert not errors, errors
        print(f'PASS {width}px: tabs, keyboard, menu, FAQs, product booking review, enquiry review, tour prefill', flush=True)
        context.close()
    page = browser.new_page(viewport={'width':1440,'height':900})
    page.goto(BASE+'workwise/')
    page.locator('.ww-photo-playground').hover()
    assert page.locator('.ww-photo-playground').evaluate("e=>e.style.getPropertyValue('--tilt-y')")
    page.locator('[data-space-tab="meeting-room"]').click()
    assert page.locator('.ww-space-panel:visible').evaluate('e=>e.getAnimations().length > 0')
    page.emulate_media(reduced_motion='reduce')
    assert page.locator('.ww-photo-playground').evaluate("e=>e.style.getPropertyValue('--tilt-y')") == '0deg'
    for route in ('spaces.html','coworking.html','locations.html','why-choose-us.html'):
        page.emulate_media(reduced_motion='no-preference')
        page.goto(BASE+'workwise/'+route)
        page.wait_for_timeout(1600)
        assert page.evaluate("[...document.querySelectorAll('[data-focus-title],[data-focus-title] *')].every(e=>getComputedStyle(e).webkitTextFillColor!=='rgba(0, 0, 0, 0)')"), route
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), route
    page.goto(BASE+'ceosuite/')
    assert page.locator('html').get_attribute('data-theme') == 'ivory'
    assert page.locator('.ww-header').count() == 0
    assert page.locator('link[href*="blue-white"]').count() == 0
    print('PASS normal motion, live reduced-motion change, visible interior titles, CEO SUITE brand isolation', flush=True)
    browser.close()
