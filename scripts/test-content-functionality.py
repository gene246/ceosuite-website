"""Local regression checks. Handoffs are intercepted; no enquiries are sent."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get('TEST_BASE_URL','http://127.0.0.1:8080')
REPORT=Path(__file__).resolve().parents[1]/'docs'/'reports'/'content-functionality'
REPORT.mkdir(exist_ok=True)

def finish(page,purpose):
    flow=page.locator('.enquiry-flow')
    for _ in range(35):
        if flow.get_attribute('data-step')=='review': return
        assert not flow.locator('[name=email],[name=phone],textarea').count()
        inputs=flow.locator('input:not([type=search])')
        if inputs.count():
            assert (flow.locator('[name=company]').count()>0)==(purpose=='partner' and flow.get_attribute('data-step').split(',')[0] in ['name','firstName'])
            for inp in inputs.all():inp.fill({'name':'Test Visitor','firstName':'Test','lastName':'Visitor','company':'Example Company','property':'Example Property','askingRent':'5000','location':'Singapore'}.get(inp.get_attribute('name'),'Example'))
            flow.get_by_role('button',name='Continue →',exact=True).click()
        elif flow.locator('.ef-clock').count():
            dial=flow.get_by_role('slider');dial.press('ArrowRight');assert int(dial.get_attribute('aria-valuenow'))%30==0
            flow.get_by_role('button',name='Continue →',exact=True).click()
        elif flow.locator('.ef-choice:not(:disabled)').count():
            assert not flow.get_by_role('button',name='Continue →',exact=True).count()
            flow.locator('.ef-choice:not(:disabled)').first.click()
        elif flow.locator('.ef-day').count():
            flow.locator('.ef-day:not(:disabled)').first.click()
            if flow.locator('.ef-calendar').count():flow.get_by_role('button',name='Continue →',exact=True).click()
        else:raise AssertionError(flow.inner_text())
    raise AssertionError('Flow did not finish')

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,390,320]:
        page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        for brand,route,purposes in [('ceosuite','contact-us.html',['general','tour','meetingRoom','serviceBooking','partner']),('workwise','get-in-touch.html',['general','tour','partner','booking'])]:
            for purpose in purposes:
                page.goto(f'{BASE}/{brand}/{route}?type={purpose}',wait_until='domcontentloaded')
                expect(page.locator('.enquiry-flow')).to_be_visible()
                page.evaluate('()=>{window.sent=[];Contact.send=(channel,key,values)=>{sent.push({channel,key,values,message:Contact.buildMessage(key,values,channel),url:Contact.urlFor(channel,key,values)});return true;}}')
                finish(page,purpose)
                body=page.locator('.enquiry-flow').inner_text()
                for banned in ['Change Purpose','How Can Our Team Reach You','Anything Else We Should Know','This is an enquiry, not a confirmed booking','Review your answers.','Not Sure Yet']:assert banned not in body
                page.get_by_role('button',name='Open WhatsApp',exact=True).click();page.get_by_role('button',name='Open Email',exact=True).click()
                sent=page.evaluate('sent');assert len(sent)==2
                assert sent[0]['url'].startswith('https://wa.me/') and sent[1]['url'].startswith('mailto:')
                assert len(sent[1]['message']['body'])>len(sent[0]['message']['body'])
                assert 'Dear ' in sent[1]['message']['body'] and '{' not in sent[1]['message']['body']
                assert ('company' in sent[0]['values'])==(purpose=='partner')
                if purpose=='booking':assert sent[0]['values']['estimate'] and ':30' in sent[0]['values']['timeRange']
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(brand,purpose,width)
                print('PASS enquiry',brand,purpose,width,flush=True)
        page.goto(BASE+'/ceosuite/compare-plans.html');expect(page.locator('.office-comparison')).to_be_visible()
        count=3 if width>700 else 2
        assert page.locator('.oc-slot:visible').count()==count
        assert page.locator('#oc-country-0 option').first.inner_text()=='Singapore'
        page.locator('#oc-country-0').select_option('China')
        labels=page.locator('#oc-office-0 option').all_text_contents();assert labels==sorted(labels)
        page.locator('#oc-office-0').select_option(index=2)
        assert 'Hangzhou - Ping An Finance Center' in page.locator('.oc-names').inner_text()
        for row in page.locator('.oc-category .oc-row').all():assert row.locator('p:visible').count()==count
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.office-comparison').screenshot(path=str(REPORT/f'compare-{width}.png'))
        assert not errors,errors;page.close()
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    page.goto(BASE+'/ceosuite/index.html');expect(page.locator('.office-atlas')).to_be_visible()
    atlas=page.locator('.office-atlas');atlas.scroll_into_view_if_needed()
    globe=atlas.locator('.atlas-map');box=globe.bounding_box();before=globe.get_attribute('data-pitch')
    page.mouse.move(box['x']+box['width']*.2,box['y']+box['height']*.5);page.mouse.down();page.mouse.move(box['x']+box['width']*.2,box['y']+box['height']*.7,steps=8);page.mouse.up()
    assert globe.get_attribute('data-pitch')!=before
    counts=page.evaluate("async()=>{const {countryGroups}=await import('/shared/js/location-directory.js');return countryGroups().flatMap(g=>g.states.map(s=>[s.name,s.offices.length]));}")
    for state,count in counts:
        atlas.locator('summary').click();atlas.locator('.atlas-choices button').get_by_text(state,exact=True).click()
        expect(atlas).to_have_attribute('data-phase','details');expect(atlas.locator('.atlas-building-pin')).to_have_count(count)
        for pin in atlas.locator('.atlas-building-pin').all():
            pin.click();expect(atlas.locator('.atlas-building-popup')).to_be_visible()
            href=atlas.locator('.atlas-building-popup a').last.get_attribute('href');assert '/location/' in href
            assert page.request.get(href).ok
        atlas.locator('.atlas-back').click()
        print('PASS state map',state,count,flush=True)
    # Clock bounds, dragging, Back retention and fractional hourly estimate.
    page.goto(BASE+'/workwise/get-in-touch.html?type=booking');flow=page.locator('.enquiry-flow');expect(flow).to_be_visible()
    for _ in range(6):
        if flow.locator('.ef-clock').count():break
        if flow.locator('.ef-choice:not(:disabled)').count():flow.locator('.ef-choice:not(:disabled)').first.click()
        else:
            flow.locator('.ef-day:not(:disabled)').first.click()
            flow.get_by_role('button',name='Continue →').click()
    dial=flow.get_by_role('slider');dial.press('End');expect(dial).to_have_attribute('aria-valuetext','22:30')
    flow.get_by_role('button',name='Continue →').click();expect(flow.get_by_role('slider')).to_have_attribute('aria-valuetext','23:00')
    flow.get_by_role('button',name='← Back').click();expect(flow.get_by_role('slider')).to_have_attribute('aria-valuetext','22:30')
    flow.get_by_role('button',name='Continue →').click();expect(flow.get_by_role('slider')).to_have_attribute('aria-valuetext','23:00')
    flow.get_by_role('button',name='← Back').click()
    dial=flow.get_by_role('slider');box=dial.bounding_box()
    page.mouse.move(box['x']+box['width']/2,box['y']+5);page.mouse.down();page.mouse.move(box['x']+box['width']-20,box['y']+box['height']/2,steps=8);page.mouse.up()
    assert int(dial.get_attribute('aria-valuenow'))%30==0
    print('PASS clock bounds, half-hour drag and Back retention',flush=True)
    page.close();browser.close()
