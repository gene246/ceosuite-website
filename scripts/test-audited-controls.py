"""Regression checks for audited enquiry links, utility controls and navigation motion."""
import os,re
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('TEST_BASE_URL','http://localhost:8080')
with sync_playwright() as pw:
 browser=pw.chromium.launch();context=browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='no-preference')
 events=[]
 context.expose_binding('recordMotion',lambda source,value:events.append(value))
 context.add_init_script("const original=Element.prototype.animate;Element.prototype.animate=function(k,o){window.recordMotion({id:o?.id,cls:this.className,frames:k});return original.call(this,k,o)}")
 page=context.new_page();page.route('https://**/*',lambda r:r.abort())
 def visit(path):
  page.goto(BASE+path,wait_until='domcontentloaded');page.wait_for_function('!!window.SiteLocale');page.wait_for_timeout(250)
  skip=page.get_by_role('button',name=re.compile('Skip intro',re.I))
  page.keyboard.press('Escape');expect(skip).not_to_be_visible()
 def settled():page.wait_for_function('!document.documentElement.classList.contains("brand-page-moving")')
 for service,tab in [('Private Offices','Private Offices'),('Coworking','Coworking')]:
  visit('/en-sg/office-services/');page.locator('.office-service-tabs').filter(has_text=tab).first.click()
  action=page.locator('.service-tab-content.active a.book-a-tour-button');expect(action).to_have_class(__import__('re').compile('ceo-button'))
  action.click();page.wait_for_url('**/contact-us/**');page.locator('#guided-enquiry').wait_for();settled()
  assert page.locator('.ef-choice[data-value="'+service+'"]').count()==1
  assert 'service='+service.replace(' ','%20') in page.url
 print('PASS both Get Started enquiry links',flush=True)
 visit('/en-sg/conference-facilities/');page.get_by_role('button',name='How can I book a venue?',exact=True).click();page.get_by_role('link',name='Web Form',exact=True).click()
 page.wait_for_url('**/contact-us/**');expect(page.locator('#guided-enquiry')).to_have_attribute('data-purpose','meetingRoom');settled()
 print('PASS FAQ Web Form link',flush=True)
 visit('/en-sg/compare-plans/');events.clear();page.locator('header a[href*="contact-us"]').first.click();page.wait_for_url('**/contact-us/**');settled()
 assert {'brand-page-exit','brand-page-enter'}<=set(e['id'] for e in events)
 events.clear();page.go_back();page.wait_for_url('**/compare-plans/');expect(page.locator('main.plan-comparison')).to_be_visible();settled();assert any(e['id']=='brand-page-enter' and e['frames'][0]['translate']=='-24px 0' for e in events)
 events.clear();page.go_forward();page.wait_for_url('**/contact-us/**');expect(page.locator('#guided-enquiry')).to_be_visible();settled();assert any(e['id']=='brand-page-enter' and e['frames'][0]['translate']=='24px 0' for e in events)
 print('PASS same-document exit, entrance, Back and Forward direction',flush=True)
 visit('/en-sg/compare-plans/');events.clear();page.evaluate("BrandNavigation.visit(SiteLocale.link('careers.html'))")
 page.wait_for_url('**/careers/');frame=page.locator('iframe[data-brand-view]:visible');expect(frame).to_have_count(1)
 assert {'brand-page-exit','brand-page-enter'}<=set(e['id'] for e in events)
 page.go_back();page.wait_for_url('**/compare-plans/');expect(frame).to_have_count(0);settled()
 # Cancel a pending legacy-page reveal: the most recent destination must win.
 page.evaluate("BrandNavigation.visit(SiteLocale.link('careers.html'));BrandNavigation.visit(SiteLocale.link('virtual-offices.html'))")
 page.wait_for_url('**/virtual-offices/');assert page.locator('iframe[data-brand-view]:visible').count()==1
 print('PASS iframe navigation, Back and rapid navigation',flush=True)
 for path in ['/en-sg/contact-us/?type=serviceBooking#enquiry','/workwise/en-hk/get-in-touch/?type=tour#enquiry']:
  visit(path);page.locator('.ef-choice').first.wait_for();page.wait_for_timeout(600);events.clear();page.locator('.ef-choice').first.click();page.wait_for_function('!document.querySelector(".ef-departing")');page.wait_for_timeout(300)
  assert any('ef-body' in str(e['cls']) and e['frames'][0].get('transform')=='translateX(48px)' for e in events)
  events.clear();page.locator('.ef-footer button').first.click();page.wait_for_function('!document.querySelector(".ef-departing")')
  assert any('ef-body' in str(e['cls']) and e['frames'][0].get('transform')=='translateX(-48px)' for e in events)
 print('PASS both enquiry flows forward/back',flush=True)
 for width in [1440,768,390,320]:
  page.set_viewport_size({'width':width,'height':900})
  for route in ['/en-sg/office-services/','/en-sg/frequently-asked-questions/','/workwise/en-hk/faqs/','/workwise/en-hk/blogs/','/workwise/en-hk/spaces/','/workwise/en-hk/location/']:
   visit(route);assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(width,route)
  print('PASS layouts',width,flush=True)
 page.set_viewport_size({'width':1440,'height':1000});page.emulate_media(reduced_motion='reduce');visit('/en-sg/compare-plans/');events.clear();page.locator('header a[href*="contact-us"]').first.click();page.wait_for_url('**/contact-us/**');settled()
 assert not any(str(e['id']).startswith('brand-page-') for e in events)
 print('PASS reduced motion',flush=True)
 browser.close()
