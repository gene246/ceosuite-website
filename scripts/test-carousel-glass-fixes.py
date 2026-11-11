from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in [1440,390]:
  page=b.new_page(viewport={'width':width,'height':950},reduced_motion='reduce')
  for route in ['ceosuite/','ceosuite/frequently-asked-questions.html','workwise/faqs.html','ceosuite/southeast-asia.html']:
   response=page.goto('http://127.0.0.1:5500/'+route,wait_until='domcontentloaded');assert response.ok;page.wait_for_timeout(1300)
   if 'faq' in route or 'questions' in route: assert page.locator(':is(.faq-question>.disclosure-button,button.faq-question)').count()>0
   assert page.locator('.orbit-pause,.country-pause').count()==0
   for btn in page.locator(':is(.faq-question>.disclosure-button,button.faq-question):visible').all()[:1]:
    assert 'glass-button-wrap' in btn.get_attribute('class')
    if not btn.is_visible(): continue
    before=btn.get_attribute('aria-expanded');btn.click();page.wait_for_timeout(100)
    assert btn.get_attribute('aria-expanded')!=before
    btn.click()
   if route=='ceosuite/':
    btn=page.get_by_role('button',name='Next office photo',exact=True);btn.hover()
    assert btn.locator('.glass-button-text').evaluate('e=>getComputedStyle(e).color')=='rgb(23, 23, 23)'
    panel=page.locator('.squeeze-panel').first;panel.scroll_into_view_if_needed();page.wait_for_timeout(300)
    assert page.locator('.ceo-location-near-you .office-expanding>.architectural-backdrop').count()==0
    page.screenshot(path=f'reports/glass-refinement/carousel-fix-{width}.png')
   if 'questions' in route:
    page.locator('.faq-question').first.scroll_into_view_if_needed();page.screenshot(path=f'reports/glass-refinement/faq-fix-{width}.png')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),route
   print('PASS',width,route,flush=True)
  page.close()
 b.close()
