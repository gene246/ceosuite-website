"""Regional country stacks retain every office, tour and enquiry link."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 for route,count in [('southeast-asia',13),('east-asia',12)]:
  for width in [1440,390,320]:
   q=b.new_page(viewport={'width':width,'height':1000},reduced_motion='reduce')
   errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   q.goto('http://127.0.0.1:5500/ceosuite/'+route+'.html',wait_until='domcontentloaded')
   q.locator('.country-photo').first.wait_for()
   assert q.locator('[data-office-name]').count()==count
   assert q.locator('.country-photo .country-view').count()==count
   for section in q.locator('.country-presented').all():
    n=section.locator('.country-photo').count()
    stack=section.locator('.country-stack').bounding_box()
    photo=section.locator('.country-photo[data-active="true"]').bounding_box()
    assert abs((photo['y']+photo['height']/2)-(stack['y']+stack['height']/2))<30,(route,width,stack,photo)
    assert section.locator('.country-photo').first.evaluate('e=>getComputedStyle(e).position')=='absolute'

    assert section.locator('article[data-active="true"]').count()==1
    if n>1:
     for i in range(n):
      section.locator('.country-stack-dots button').nth(i).click()
      assert section.locator('article[data-active="true"]').get_attribute('data-office-name')==section.locator('.country-photo[data-active="true"] img').get_attribute('alt')
      assert section.locator('.country-photo[data-active="true"] a').get_attribute('href')
     section.locator('.country-stack').focus();q.keyboard.press('ArrowRight')
     assert section.locator('.country-stack-controls [role="status"]').inner_text().startswith('1 /')
    else:
     assert section.locator('.country-stack-controls').count()==0
     assert section.locator('.country-photo .country-view').count()==1
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
   # City shortcuts select the city even if it is not the first card in its country.
   city='Ho Chi Minh City' if route=='southeast-asia' else 'Hangzhou'
   q.locator('.regional-city-nav a').filter(has_text=city).click()
   visible=q.locator('article[data-active="true"] .flow-eyebrow').all_text_contents()
   assert any(city in text for text in visible),visible
   assert q.locator('.regional-tour-link').count()==(1 if route=='southeast-asia' else 2)
   for href in q.locator('.country-view').evaluate_all('es=>es.map(e=>e.href)'):
    assert q.request.get(href).ok,href
   assert not errors,errors
   print('PASS',route,width,'all offices, country stacks, city jumps, links, tours and bounds',flush=True)
   q.close()
 b.close()
