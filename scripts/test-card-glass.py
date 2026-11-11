from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch();page=b.new_page(viewport={'width':1440,'height':900})
 for path in ['ceosuite/','ceosuite/compare-plans.html','ceosuite/about-us.html','workwise/','workwise/spaces.html']:
  response=page.goto('http://127.0.0.1:5500/'+path,wait_until='domcontentloaded');page.wait_for_timeout(2200)
  if response.status==404: continue
  cards=page.locator('.liquid-card');print(path,cards.count())
  assert cards.count()>0
  card=cards.first;card.scroll_into_view_if_needed();page.wait_for_timeout(1100);card.hover(force=True);page.wait_for_timeout(300)
  assert card.locator(':scope > .liquid-card-surface').count()==1
  assert card.locator(':scope > .liquid-card-surface').evaluate('(e)=>getComputedStyle(e,"::before").animationName')=='liquid-rim-orbit'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.emulate_media(reduced_motion='reduce');assert page.locator('.liquid-card-surface').first.evaluate('(e)=>getComputedStyle(e,"::before").animationName')=='none'
 print('PASS card decoration, hover rim, widths and reduced motion');b.close()
