"""Exercise locale routing, menus and regional channels without contacting sales."""
import os
from playwright.sync_api import sync_playwright, expect

BASE=os.getenv('LOCALIZATION_BASE_URL','http://127.0.0.1:8080').rstrip('/')

def load(page,route,width=1440):
    page.set_viewport_size({'width':width,'height':900})
    response=page.goto(BASE+route,wait_until='domcontentloaded')
    assert response.status == 200, (route,response.status)
    page.wait_for_function("document.documentElement.dataset.localeReady === 'true'")
    skip=page.get_by_role('button',name='Skip Intro',exact=True)
    skip.evaluate_all('(elements) => elements.forEach(element => element.click())')

with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context(timezone_id='Asia/Singapore')
    page=context.new_page()
    page.goto(BASE+'/',wait_until='domcontentloaded')
    page.wait_for_url('**/en-sg/')
    page.wait_for_function("document.documentElement.dataset.localeReady === 'true'")
    for route in ['/en-sg/not-a-real-page/', '/workwise/zh-hk/not-a-real-page/']:
        assert context.request.get(BASE+route).status == 404, route
    response=context.request.get(BASE+'/en-sg/contact-us/?purpose=tour')
    assert response.status == 200
    assert 'data-route-page="contact-us.html"' in response.text()
    print('PASS root redirect, enquiry deep link and real 404s',flush=True)
    for route,width in [('/en-sg/',1440),('/zh-sg/',390),('/ko-kr/',768),('/ms-my/',1024),('/vi-vn/',1200),('/workwise/zh-hk/',320)]:
        load(page,route,width)
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'),route
        expect(page.locator('.regional-contact-dock .workspace-call')).to_have_count(1)
        expect(page.locator('.regional-contact-dock .workspace-chat')).to_have_count(1)
        page.locator('.regional-trigger').first.click()
        popup=page.locator('#regional-region')
        expect(popup).to_be_visible()
        popup.evaluate('async e => {await Promise.all(e.getAnimations().map(a => a.finished))}')
        box=popup.bounding_box()
        assert box['x']>=0 and box['x']+box['width']<=width,box
        page.keyboard.press('Escape')
        expect(popup).to_be_hidden()
        if not route.startswith('/workwise/') and width < 1280:
            page.locator('.header-menu-btn').click()
            cta=page.locator('.mobile-menu .primary-menu>.menu>li>a[href*="contact-us"]')
            expect(cta).to_be_visible()
            assert cta.evaluate("e => getComputedStyle(e).justifyContent") == 'center'
            page.locator('.header-close-btn').click()
        print('PASS responsive controls',route,width,flush=True)

    for route,channel in [('/zh-cn/','WeChat'),('/ko-kr/','Kakao Talk'),('/th-th/','Line')]:
        load(page,route,390)
        page.get_by_role('button',name=channel,exact=True).click()
        dialog=page.locator('.regional-qr[open]')
        expect(dialog).to_be_visible()
        page.wait_for_function("document.querySelector('.regional-qr[open] img').naturalWidth > 0")
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
        print('PASS regional QR',channel,flush=True)

    load(page,'/en-sg/location-listing/?ceo_loc=kuala-lumpur')
    page.wait_for_function("[...document.querySelectorAll('[data-office-card]')].filter(e=>!e.hidden).length===4")
    page.locator('.regional-trigger').nth(1).click()
    page.locator('#regional-language a').filter(has_text='简体中文').click()
    page.wait_for_url('**/zh-sg/location-listing/?ceo_loc=kuala-lumpur')
    # Language changes keep the outer document and initialize the other locale
    # inside the existing compatibility view.
    view = page.locator('iframe[data-brand-view]:visible')
    expect(view).to_have_count(1)
    localized = view.element_handle().content_frame()
    localized.wait_for_function("document.documentElement.dataset.localeReady==='true'")
    expect(localized.locator('.js-hero-title')).to_contain_text('吉隆坡')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
    expect(page.locator('.js-hero-title')).to_contain_text('吉隆坡')
    print('PASS city, language and refresh',flush=True)

    load(page,'/workwise/zh-hk/')
    page.locator('a[href$="#find-your-space"]').first.click()
    page.locator('.regional-trigger').nth(1).click()
    page.locator('#regional-language a').filter(has_text='English').click()
    page.wait_for_url('**/workwise/en-hk/#find-your-space')
    view = page.locator('iframe[data-brand-view]:visible')
    expect(view).to_have_count(1)
    localized = view.element_handle().content_frame()
    localized.wait_for_function("document.documentElement.dataset.localeReady==='true'")
    expect(localized.locator('#find-your-space')).to_be_in_viewport()
    print('PASS language switch preserves anchor',flush=True)

    load(page,'/zh-hk/compare-plans/')
    page.locator('.oc-add').click()
    expect(page.locator('select[id^="oc-country-"]')).to_have_count(3)
    page.locator('.oc-remove').nth(1).click()
    expect(page.locator('select[id^="oc-country-"]')).to_have_count(2)
    page.locator('#oc-country-0').select_option('Hong Kong')
    expect(page.locator('#oc-country-0')).to_have_value('Hong Kong')
    assert page.locator('#oc-office-0 option').count()>=2
    print('PASS translated comparison controls',flush=True)

    load(page,'/zh-hk/contact-us/#enquiry',390)
    page.locator('[data-purpose="tour"]').first.click()
    page.locator('[data-value="Bangkok"]').click()
    page.locator('.ef-choice').first.click()
    expect(page.locator('.ef-calendar')).to_be_visible()
    page.locator('.ef-day:not(:disabled)').first.click()
    page.locator('.ef-time-presets button').first.click()
    office=page.locator('.ef-clock-value').inner_text()
    page.locator('[data-zone="local"]').click()
    local=page.locator('.ef-clock-value').inner_text()
    assert office!=local,(office,local)
    page.locator('[data-zone="office"]').click()
    expect(page.locator('.ef-clock-value')).to_have_text(office)
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
    print('PASS translated calendar and time-zone switching',flush=True)
    browser.close()
