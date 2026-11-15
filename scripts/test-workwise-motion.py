"""Intro lifecycle and supplied Kiln interactions; no external submissions."""
from playwright.sync_api import sync_playwright, expect
import os

BASE=os.getenv('WORKWISE_BASE_URL','http://127.0.0.1:8080/').rstrip('/')+'/'

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE+'workwise/',wait_until='domcontentloaded')
    expect(page.locator('.ww-intro')).to_be_visible()
    page.keyboard.press('Tab')
    expect(page.get_by_role('button',name='Skip intro')).to_be_focused()
    page.get_by_role('button',name='Skip intro').click()
    expect(page.locator('.ww-intro')).to_have_count(0)
    assert not page.locator('main').evaluate('e=>e.inert')
    assert page.evaluate('document.documentElement.style.overflow') != 'hidden'
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('.ww-intro')).to_be_visible()
    page.wait_for_timeout(1050)
    assert 'circle(' in page.locator('.ww-intro-inverse').get_attribute('style')
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(80)
    assert '195px' in page.locator('.ww-intro-inverse').get_attribute('style')
    page.keyboard.press('Escape')
    expect(page.locator('.ww-intro')).to_have_count(0)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('.ww-intro')).to_be_visible()
    expect(page.locator('.ww-intro')).to_have_count(0,timeout=4000)
    assert not page.locator('main').evaluate('e=>e.inert')
    assert page.evaluate('document.documentElement.style.overflow') != 'hidden'
    page.get_by_role('button',name='Open menu',exact=True).click()
    page.locator('.ww-nav > a').first.click()
    expect(page.locator('.ww-intro')).to_have_count(0)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('.ww-intro')).to_be_visible()
    page.emulate_media(reduced_motion='reduce')
    expect(page.locator('.ww-intro')).to_have_count(0)
    assert not page.locator('main').evaluate('e=>e.inert')
    page.reload()
    expect(page.locator('.ww-intro')).to_have_count(0)
    print('PASS intro: entry, refresh, clipping, resize, skip, Escape, completion, internal navigation, reduced motion, focus/scroll restoration',flush=True)

    for width in (1440,390,320):
        page.set_viewport_size({'width':width,'height':900})
        page.goto(BASE+'workwise/')
        word=page.locator('.ww-kiln-word')
        expect(word).to_be_attached()
        word.scroll_into_view_if_needed()
        expect(word.locator('[role=button]')).to_have_count(8)
        assert word.locator('path').evaluate_all("els=>els.every(e=>!e.getAttribute('d').includes('NaN'))")
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.get_by_role('button',name='Change footer pattern').click()
        expect(page.locator('.ww-kiln')).to_have_attribute('data-pattern','1')
        letter=word.locator('[role=button]').first
        before=letter.locator('path').get_attribute('d')
        letter.focus()
        page.keyboard.press('Enter')
        assert letter.locator('path').get_attribute('d') == before
        page.emulate_media(reduced_motion='no-preference')
        letter.hover()
        page.wait_for_timeout(220)
        assert letter.locator('path').get_attribute('d') != before
        letter.focus()
        page.keyboard.press('Enter')
        assert letter.locator('path').evaluate('e=>e.getAnimations().length>0')
        page.emulate_media(reduced_motion='reduce')
        page.get_by_role('button',name='Back to top',exact=True).click()
        page.wait_for_function('scrollY<5')
        expect(page.locator('.ww-header .ww-logo')).to_be_focused()
        print(f'PASS {width}px: wordmark geometry, hover lens, keyboard stamp, pattern switch, reduced motion, back to top',flush=True)

    # Shared carousel imports still retain CEO SUITE's optical treatment.
    page.set_viewport_size({'width':1440,'height':900})
    page.goto(BASE+'ceosuite/serviced-office.html')
    arc=page.locator('.office-arc')
    expect(arc).to_be_visible()
    before=arc.locator('.arc-count').inner_text()
    arc.get_by_role('button',name='Next office',exact=True).click()
    page.wait_for_timeout(120)
    assert arc.locator('.arc-count').inner_text()!=before
    assert page.locator('link[href*="photo-glass.css"]').count()==1
    page.goto(BASE+'ceosuite/')
    squeeze=page.locator('.home-office-squeeze')
    expect(squeeze).to_be_attached()
    squeeze.scroll_into_view_if_needed()
    before=squeeze.locator('.squeeze-count').inner_text()
    squeeze.get_by_role('button',name='Next office',exact=True).click()
    page.wait_for_timeout(150)
    assert squeeze.locator('.squeeze-count').inner_text()!=before
    assert page.locator('html').get_attribute('data-theme')=='ivory'
    assert not errors,errors
    print('PASS CEO SUITE office and homepage carousels retain behaviour and glass; no browser errors',flush=True)
    browser.close()
