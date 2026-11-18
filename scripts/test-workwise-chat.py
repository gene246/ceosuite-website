"""Local chat preview: office choices, requests, composer and mobile layout."""
import json
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
locales=json.loads((ROOT/'shared/data/localization/regions.json').read_text(encoding='utf-8'))['workwise']['locales']
BASE='http://127.0.0.1:5500'
booking_date=date.today()+timedelta(days=14)
while booking_date.weekday()>4:
    booking_date+=timedelta(days=1)
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(reduced_motion='reduce')
    page.route('https://**/*',lambda r:r.abort())
    for locale in locales:
        page.goto(f'{BASE}/workwise/{locale}/',wait_until='domcontentloaded')
        page.locator('.workspace-chat').click()
        for name,value in [('Name','Test User'),('Email','test@example.com'),('Company','Preview Test')]:
            page.locator(f'.chat-lead input[name="{name}"]').fill(value)
        page.locator('.chat-lead button').click()
        page.locator('.chat-choices button').click()
        assert page.locator('.chat-choices button').count()==2
        page.locator('.chat-choices button').last.click()
        assert page.locator('.chat-choices button').count()==4
        page.wait_for_function("document.querySelector('.chat-office img').naturalWidth>0")
        for width in [1440,768,390,320]:
            page.set_viewport_size({'width':width,'height':844})
            assert page.locator('.ceo-chat').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.locator('.ceo-chat').evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}')
        page.locator('.chat-choices button').first.click()
        page.locator('.chat-choices button',has_text='Request Quote').click()
        page.locator('.chat-choices button',has_text='Yes').click()
        for name,value in [('Country code','+852'),('Phone number','12345678'),('Team count','2'),('Preferred Start Date',booking_date.isoformat())]:
            page.locator(f'.chat-request input[name="{name}"]').fill(value)
        page.locator('.chat-request select').select_option('1 month')
        page.locator('.chat-request button[type="submit"]').click()
        assert page.locator('.chat-summary').is_visible()
        page.locator('.chat-composer input').fill('What services are available?')
        page.locator('.chat-composer button').click()
        assert 'Automated replies are unavailable' in page.locator('.chat-body').inner_text()
        page.locator('.chat-header button').click()
        assert not page.locator('.ceo-chat').is_visible()
        page.locator('.workspace-chat').click()
        assert page.locator('.chat-summary').count()==1
        page.keyboard.press('Escape')
        assert not page.locator('.ceo-chat').is_visible()
        print('PASS',locale,'choices, quote, composer, close/reopen, four widths',flush=True)
    browser.close()
