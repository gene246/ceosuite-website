"""Exercise every guided enquiry without sending messages or opening apps."""
import os
from playwright.sync_api import sync_playwright, expect
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
BASE='http://127.0.0.1:5500/'

def finish(page):
    flow=page.locator('.enquiry-flow')
    for _ in range(30):
        step=flow.get_attribute('data-step')
        if step=='review': return
        for inp in flow.locator('input:not([type=search]),textarea').all():
            name=inp.get_attribute('name')
            value={'email':'visitor@example.com','phone':'80837723','name':'Test Visitor','firstName':'Test','lastName':'Visitor','company':'Example Co','property':'Example Building','message':'Please contact me.','notes':'Please contact me.','remark':'Please contact me.','askingRent':'Please advise','location':'Singapore'}.get(name,'Example')
            inp.fill(value)
        choices=flow.locator('.ef-choice:not(:disabled)')
        if choices.count() and not flow.locator('.ef-choice[aria-pressed=true]:not(:disabled)').count():
            choices.first.click()
        if flow.locator('.ef-day').count() and not flow.locator('.ef-day[aria-pressed=true]').count():
            flow.locator('.ef-day:not(:disabled)').first.click()
        flow.get_by_role('button',name='Continue →',exact=True).click()
    raise AssertionError('Flow did not finish: '+flow.get_attribute('data-step'))

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,390,320]:
        for brand,route,purposes in [('ceosuite','contact-us.html',['general','tour','meetingRoom','serviceBooking','partner']),('workwise','get-in-touch.html',['general','tour','partner','booking'])]:
            page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            for purpose in purposes:
                page.goto(BASE+brand+'/'+route,wait_until='domcontentloaded')
                flow=page.locator('.enquiry-flow')
                expect(flow).to_have_attribute('data-step','purpose')
                assert not page.locator('form[data-contact-form]:visible').count()
                page.evaluate('()=>{window.sent=[];Contact.send=(channel,template,values)=>{sent.push({channel,template,values,url:Contact.urlFor(channel,template,values)});return true}}')
                flow.locator(f'.ef-purpose[data-purpose="{purpose}"]').click()
                finish(page)
                assert not flow.locator('input:visible,textarea:visible').count()
                # Review edit and Back preserve typed values and purpose.
                flow.get_by_role('button',name='Edit What Should We Call You?',exact=True).click()
                expect(flow.locator('input').first).to_have_value('Test' if flow.locator('[name=firstName]').count() else 'Test Visitor')
                finish(page)
                flow.get_by_role('button',name='Open WhatsApp',exact=True).click()
                flow.get_by_role('button',name='Open Email',exact=True).click()
                sent=page.evaluate('sent')
                assert len(sent)==2 and sent[0]['url'].startswith('https://wa.me/') and sent[1]['url'].startswith('mailto:'),sent
                assert sent[0]['values']['email']=='visitor@example.com'
                assert sent[0]['values']['phone'].startswith('+852' if brand=='workwise' else '+65')
                assert '{' not in page.evaluate('Contact.buildMessage(sent[0].template,sent[0].values).body')
                if purpose=='booking':
                    assert sent[0]['values']['estimate'] and sent[0]['values']['timeRange']
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert not errors,errors
                print('PASS',brand,purpose,width,'step gating, retained answers, review and both handoffs',flush=True)
            page.close()
    # Deep links, required validation, country picker and booking restrictions.
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    page.goto(BASE+'ceosuite/contact-us.html?type=tour&location=centennial-tower#enquiry')
    flow=page.locator('.enquiry-flow')
    expect(flow).to_have_attribute('data-step','cityChoice')
    expect(flow.locator('.ef-choice[aria-pressed=true]')).to_have_text('Singapore')
    flow.get_by_role('button',name='Continue →').click()
    expect(flow.locator('.ef-choice[aria-pressed=true]')).to_contain_text('Centennial Tower')
    flow.get_by_role('button',name='Continue →').click()
    flow.get_by_role('button',name='Continue →').click()
    expect(flow.locator('.ef-error')).to_be_visible()
    page.goto(BASE+'workwise/get-in-touch.html?type=booking')
    flow.locator('.ef-choice').filter(has_text='Private Office').click()
    flow.get_by_role('button',name='Continue →').click()
    expect(flow.locator('.ef-choice').filter(has_text='Nan Fung Tower')).to_be_disabled()
    flow.locator('.ef-choice').filter(has_text='Chinachem Tower').click()
    flow.get_by_role('button',name='Continue →').click()
    flow.locator('.ef-choice').filter(has_text='Hourly').click()
    flow.get_by_role('button',name='Continue →').click()
    flow.locator('.ef-day:not(:disabled)').nth(0).click()
    flow.locator('.ef-day:not(:disabled)').nth(1).click()
    flow.get_by_role('button',name='Continue →').click()
    flow.locator('.ef-choice[data-value="09:00"]').click()
    flow.get_by_role('button',name='Continue →').click()
    expect(flow.locator('.ef-choice[data-value="08:00"]')).to_be_disabled()
    flow.locator('.ef-choice[data-value="11:00"]').click()
    flow.get_by_role('button',name='Continue →').click()
    finish(page)
    page.evaluate('()=>{window.sent=[];Contact.send=(channel,template,values)=>{sent.push(values);return true}}')
    flow.get_by_role('button',name='Open WhatsApp').click()
    values=page.evaluate('sent[0]')
    rate=page.locator('#booking-step1 [name="space-type"][value="Private Office"]').get_attribute('data-price')
    assert values['dates'].count(', ')==1 and values['timeRange']=='09:00 – 11:00'
    assert values['estimate']=='HKD '+format(int(rate)*4,',')
    flow.get_by_role('button',name='Edit How Long Do You Need the Space?',exact=True).click()
    flow.locator('.ef-choice').filter(has_text='Weekly').click()
    flow.get_by_role('button',name='Continue →').click()
    finish(page)
    flow.get_by_role('button',name='Open WhatsApp').click()
    values=page.evaluate('sent[1]')
    assert values['estimate']=='HKD '+format(int(rate)*40,',') and not values['timeRange']
    print('PASS multi-date hourly estimate, disabled end times and weekly conversion',flush=True)
    browser.close()
