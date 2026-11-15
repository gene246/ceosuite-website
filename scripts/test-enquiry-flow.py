"""Exercise grouped enquiry flows without opening apps or sending messages."""
import os
from playwright.sync_api import sync_playwright, expect
BASE=os.getenv('ENQUIRY_BASE_URL','http://localhost:8080/').rstrip('/')+'/'
VALUES=dict(name='Test Visitor',firstName='Test',lastName='Visitor',company='Example Co',property='Example Tower',location='Singapore',askingRent='SGD 10,000',people='8')

def finish(page):
    flow=page.locator('.enquiry-flow')
    for _ in range(20):
        if flow.get_attribute('data-step')=='review': return
        for control in flow.locator('input').all():
            control.fill(VALUES.get(control.get_attribute('name'),'Example'))
        if flow.locator('.ef-calendar').count(): flow.locator('.ef-day:not(:disabled)').first.click()
        if flow.locator('.ef-clock').count():
            if flow.locator('.ef-time-select').count():
                flow.get_by_role('button',name='Morning',exact=True).click()
            else:
                flow.locator('.ef-clock-dial').focus()
                page.keyboard.press('ArrowRight')
        if flow.locator('[data-field=duration] .ef-choice').count():
            flow.locator('[data-field=duration] .ef-choice').filter(has_text='1 Hour').click()
        next_button=flow.locator('.ef-footer .ef-primary')
        if next_button.count(): next_button.click()
        else: flow.locator('.ef-choice:not(:disabled)').first.click()
    raise AssertionError('Unfinished '+flow.get_attribute('data-step'))

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (1440,390,320):
        page=browser.new_page(viewport=dict(width=width,height=900),reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        for purpose in ('general','tour','meetingRoom','serviceBooking','partner'):
            page.goto(BASE+'ceosuite/contact-us.html?type='+purpose)
            flow=page.locator('.enquiry-flow')
            expect(flow).to_be_visible()
            page.evaluate("""()=>{window.sent=[];Contact.send=(channel,template,values)=>{
              sent.push({channel,values,url:Contact.urlFor(channel,template,values),message:Contact.buildMessage(template,values,channel)});return true;}}""")
            finish(page)
            assert flow.locator('table.ef-review').count()==1
            assert flow.locator('.ef-review button').evaluate_all("buttons=>buttons.every(b=>b.getBoundingClientRect().width<100)")
            flow.get_by_role('button',name='Edit Your Details',exact=True).click()
            flow.locator('[name=name],[name=firstName]').first.fill('Updated')
            flow.locator('.ef-footer .ef-primary').click()
            expect(flow).to_have_attribute('data-step','review')
            for channel in ('Open WhatsApp','Open Email'):
                flow.get_by_role('button',name=channel,exact=True).click()
            sent=page.evaluate('sent')
            assert len(sent)==2 and sent[0]['url'].startswith('https://wa.me/') and sent[1]['url'].startswith('mailto:')
            assert all('{' not in item['message']['body'] for item in sent)
            assert all('email' not in item['values'] and 'phone' not in item['values'] for item in sent)
            assert ('company' in sent[0]['values'])==(purpose=='partner')
            if purpose=='meetingRoom':
                assert sent[0]['values']['duration']=='1 Hour' and sent[0]['values']['timeZone']=='Asia/Singapore'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors,errors
            print('PASS',width,purpose,flush=True)
        page.close()
    page=browser.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
    page.goto(BASE+'ceosuite/contact-us.html?type=general')
    flow=page.locator('.enquiry-flow')
    flow.get_by_role('button',name='No Preference',exact=True).click()
    flow.get_by_role('button',name='No Preference',exact=True).click()
    flow.locator('.ef-footer .ef-primary').click()
    expect(flow).to_have_attribute('data-step','firstName,lastName')
    flow.locator('[name=firstName]').fill('Test')
    flow.locator('.ef-footer .ef-primary').click()
    expect(flow).to_have_attribute('data-step','review')
    page.goto(BASE+'ceosuite/contact-us.html?type=meetingRoom')
    flow.locator('.ef-choice[data-value=Singapore]').click()
    flow.locator('.ef-choice').first.click()
    expect(flow.locator('.ef-footer .ef-primary')).to_be_disabled()
    assert flow.locator('.ef-clock-value').inner_text()=='Choose Time'
    flow.get_by_role('button',name='More People').click()
    flow.get_by_role('button',name='More People').click()
    expect(flow.locator('[name=people]')).to_have_value('2')
    expect(flow).to_have_attribute('data-step','date,time,duration,people')
    for selector in ('.workspace-call','.workspace-whatsapp','.workspace-chat'):
        assert page.locator(selector).evaluate("e=>getComputedStyle(e).position")!='fixed'
    page.goto(BASE+'workwise/get-in-touch.html?type=general')
    expect(flow).to_be_visible()
    finish(page)
    expect(flow).to_have_attribute('data-step','review')
    print('PASS optional skips, required validation, attendance, mobile contact controls, Work Wise smoke',flush=True)
    browser.close()
