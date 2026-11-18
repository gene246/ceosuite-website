from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1440,'height':1000})
 p.route('https://**/*',lambda r:r.abort())
 p.add_init_script("const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[RealDate.parse('2026-11-18T00:00:00Z')]))}static now(){return RealDate.parse('2026-11-18T00:00:00Z')}}")
 for brand,path,clicks in [('ceo','/en-sg/contact-us/?type=tour#enquiry',2),('wise','/workwise/en-hk/get-in-touch/?type=tour#enquiry',2),('booking','/workwise/en-hk/get-in-touch/?type=booking#enquiry',4)]:
  p.goto('http://localhost:8080'+path,wait_until='domcontentloaded')
  for i in range(clicks):
   p.locator('.ef-body:not(.ef-departing) .ef-choice').first.click()
   p.wait_for_function('!document.querySelector(".ef-departing")')
  expect(p.locator('.ef-schedule-card')).to_be_visible()
  assert p.locator('.ef-schedule-slot').count()==17
  today=p.locator('.ef-schedule-day[aria-current="date"]');today.click()
  expect(p.locator('[data-time="09:30"]')).to_be_disabled()
  p.locator('[data-time="10:00"]').click()
  if brand=='booking':
   p.locator('[data-date="2026-11-19"]').click()
   assert p.locator('.ef-schedule-day[aria-pressed="true"]').count()==2
   p.locator('.ef-schedule-time-tabs button').last.click()
   expect(p.locator('[data-time="10:00"]')).to_be_disabled()
   p.locator('[data-time="10:30"]').click()
  expect(p.locator('.ef-footer .ef-primary')).to_be_enabled()
  p.evaluate("const Before=Date;window.Date=class extends Before{constructor(...a){super(...(a.length?a:[Before.parse('2026-11-18T00:01:00Z')]))}static now(){return Before.parse('2026-11-18T00:01:00Z')}};document.dispatchEvent(new Event('visibilitychange'))")
  expect(p.locator('.ef-footer .ef-primary')).to_be_disabled()
  if brand=='booking':p.locator('.ef-schedule-time-tabs button').first.click()
  expect(p.locator('[data-time="10:00"]')).to_be_disabled()
  expect(p.locator('[data-time="10:30"]')).to_be_enabled()
  for width in [768,390,320]:
   p.set_viewport_size({'width':width,'height':900})
   assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1')
   card=p.locator('.ef-schedule-card').bounding_box()
   assert card['x']>=0 and card['x']+card['width']<=width
   if width<=390:
    assert p.locator('.regional-contact-dock').evaluate('(e)=>getComputedStyle(e).position')=='static'
  p.set_viewport_size({'width':1440,'height':1000})
  print('PASS',brand,'date/time, cutoff, range, mobile layout')
 b.close()
