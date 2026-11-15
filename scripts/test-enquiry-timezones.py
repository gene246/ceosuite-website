"""Timezone selection preserves office-local enquiry values; no external apps opened."""
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 for zone,city,expected in [('Asia/Singapore','Manila','09:00 AM'),('Asia/Singapore','Seoul','08:00 AM'),('America/New_York','Manila','08:00 PM'),('Asia/Kolkata','Manila','06:30 AM')]:
  context=browser.new_context(timezone_id=zone,viewport={'width':390,'height':900},reduced_motion='reduce')
  page=context.new_page()
  page.add_init_script("""const OriginalDate=Date; window.Date=class extends OriginalDate {
   constructor(...args){super(...(args.length?args:['2027-01-18T04:00:00Z']));}
   static now(){return OriginalDate.parse('2027-01-18T04:00:00Z');}
  };""")
  page.goto('http://127.0.0.1:8080/ceosuite/contact-us.html?type=tour')
  flow=page.locator('#guided-enquiry')
  flow.locator(f'.ef-choice[data-value="{city}"]').click()
  flow.locator('.ef-choice').first.click()
  flow.locator('.ef-day:not(:disabled)').first.click()
  flow.get_by_role('button',name='Morning',exact=True).click()
  flow.locator('[data-zone=local]').click()
  expect(flow.locator('.ef-clock-value')).to_have_text(expected)
  flow.locator('[data-zone=office]').click()
  expect(flow.locator('.ef-clock-value')).to_have_text('09:00 AM')
  # Flexible stays selected when the calendar causes the step to rerender.
  flow.get_by_role('button',name='I’m Flexible',exact=True).click()
  flow.locator('.ef-day:not(:disabled)').first.click()
  expect(flow.get_by_role('button',name='I’m Flexible',exact=True)).to_have_attribute('aria-pressed','true')
  flow.get_by_role('button',name='Morning',exact=True).click()
  if city=='Seoul':
   flow.locator('[data-zone=local]').click()
   hour=flow.locator('.ef-time-controls select').nth(0)
   key=hour.locator('option').evaluate_all("options=>options.find(o=>o.text==='09').value")
   hour.select_option(key)
   flow.locator('[data-zone=office]').click()
   expect(flow.locator('.ef-clock-value')).to_have_text('10:00 AM')
  flow.locator('.ef-footer .ef-primary').click()
  flow.locator('[name=firstName],[name=name]').first.fill('Test')
  flow.locator('.ef-footer .ef-primary').click()
  page.evaluate("window.sent=null; Contact.send=(channel,template,values)=>{window.sent=values;return true}")
  flow.get_by_role('button',name='Open Email',exact=True).click()
  sent=page.evaluate('sent')
  assert sent['time']==('10:00' if city=='Seoul' else '09:00'),sent
  assert sent['timeZone']==('Asia/Seoul' if city=='Seoul' else 'Asia/Manila')
  print('PASS',zone,city,'office time',sent['time'],flush=True)
  context.close()
 browser.close()
