"""Homepage finder removal and restored all-city globe, without regional regressions."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in [1440,390,320]:
  q=b.new_page(viewport={'width':width,'height':950},reduced_motion='reduce')
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto('http://127.0.0.1:5500/ceosuite/',wait_until='domcontentloaded')
  q.locator('.office-atlas').wait_for()
  assert q.locator('.concept-finder').count()==0
  assert q.locator('.office-atlas').count()==1
  assert q.locator('.atlas-pin').count()==12
  assert q.locator('#atlas-value').inner_text()=='All'
  assert q.locator('.office-atlas').evaluate('e=>e.previousElementSibling.classList.contains("ceo-premium-workspace") && e.nextElementSibling.id==="explore-locations"')
  q.locator('.atlas-filter summary').click()
  q.locator('.atlas-choices button').filter(has_text='Singapore').click()
  q.wait_for_function('document.querySelector(".office-atlas").dataset.phase==="details"')
  assert q.locator('.atlas-city-link').get_attribute('href')=='southeast-asia.html#city-singapore'
  assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('PASS home',width,'finder removed, 12 cities, placement and regional destination',flush=True)
  q.close()
 for path,count in [('home.html',12),('southeast-asia.html',7),('east-asia.html',5)]:
  q=b.new_page(reduced_motion='reduce');q.goto('http://127.0.0.1:5500/ceosuite/'+path,wait_until='domcontentloaded');q.locator('.atlas-pin').first.wait_for();assert q.locator('.office-atlas').count()==1;assert q.locator('.atlas-pin').count()==count;print('PASS',path,count,'pins',flush=True);q.close()
 b.close()
