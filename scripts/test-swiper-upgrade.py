"""Record/compare existing slider geometry, images and controls across the vendor upgrade."""
import argparse
import json
import os
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--record-baseline', action='store_true')
args = parser.parse_args()
base = os.getenv('VA_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
out = Path('docs/reports/va-remediation/swiper-upgrade')
out.mkdir(parents=True, exist_ok=True)
routes = ['/en-sg/', '/en-sg/office-amp-services-coworking/',
          '/en-sg/location/athenee-tower/', '/en-sg/about-us/', '/en-sg/partner-page/',
          '/en-sg/booking-detail/', '/workwise/en-hk/location/nan-fung-tower/',
          '/workwise/en-hk/space/coworking/', '/workwise/en-hk/workplace-solution-landing-page/']
results = []
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    for width in (1440, 390):
        page.set_viewport_size({'width': width, 'height': 900})
        for number, route in enumerate(routes):
            response = page.goto(base + route, wait_until='domcontentloaded')
            assert response.status == 200, route
            page.wait_for_timeout(1200)
            page.evaluate('document.fonts.ready')
            sliders = page.locator('.swiper').element_handles()
            for index, slider in enumerate(sliders):
                if not slider.evaluate('e=>e.isConnected && !!e.swiper && e.getBoundingClientRect().width>0 && e.getBoundingClientRect().height>0'):
                    continue
                slider.scroll_into_view_if_needed()
                for attempt in range(50):
                    if slider.evaluate('e=>[...e.querySelectorAll("img")].every(img=>img.complete&&img.naturalWidth>1)'):
                        break
                    page.wait_for_timeout(200)
                else:
                    raise AssertionError((route, 'Slider images did not finish loading'))
                slider.evaluate('e=>{e.swiper.autoplay?.stop();e.swiper.params.speed=0;if(e.swiper.params.loop)e.swiper.slideToLoop(0,0,false);else e.swiper.slideTo(0,0,false)}')
                page.wait_for_timeout(150)
                metrics = slider.evaluate('''e=>{const s=e.swiper,r=e.getBoundingClientRect();return {
                    width:Math.round(r.width),height:Math.round(r.height),slides:[...s.slides].filter(n=>!n.hasAttribute('data-theme-loop-copy')).length,
                    perView:s.params.slidesPerView,space:s.params.spaceBetween,effect:s.params.effect,
                    slideWidths:[...s.slides].filter(n=>!n.hasAttribute('data-theme-loop-copy')).map(n=>Math.round(n.getBoundingClientRect().width)),
                    navigationIcons:e.parentElement.querySelectorAll('.swiper-navigation-icon').length
                }}''')
                name = f'{width}-{number}-{index}'
                image = out / (name + ('-before.png' if args.record_baseline else '-after.png'))
                page.screenshot(path=str(image), animations='disabled')
                results.append({'key': name, 'route': route, 'metrics': metrics})
                if not args.record_baseline:
                    baseline = json.loads((out / 'baseline.json').read_text(encoding='utf8'))
                    old = next(r for r in baseline if r['key'] == name)
                    assert old['metrics'] == metrics, (name, old['metrics'], metrics)
                    before = Image.open(out / (name + '-before.png')).convert('RGB')
                    after = Image.open(image).convert('RGB')
                    assert before.size == after.size, name
                    diff = ImageChops.difference(before, after)
                    changed = sum(1 for pixel in (diff.get_flattened_data() if hasattr(diff, 'get_flattened_data') else diff.getdata()) if max(pixel) > 20)
                    # Report image differences for review; geometry/control assertions are strict.
                    results[-1]['changed_pixel_fraction'] = changed / (before.width * before.height)
                    outcome = slider.evaluate('''e=>{const s=e.swiper;if(s.isLocked||s.slides.length<2)return 'locked';
                        const before=s.realIndex;s.slideNext(0);return s.realIndex!==before?'advanced':'end';}''')
                    assert outcome != 'end', (name, 'Next did not advance')
                    if slider.evaluate('e=>!!e.querySelector("[data-theme-loop-copy]")'):
                        for _ in range(5):
                            state = slider.evaluate('''e=>{const s=e.swiper;const slide=s.slides[s.activeIndex];
                                const before=slide.querySelector('img')?.src;
                                const button=Array.isArray(s.navigation.nextEl)?s.navigation.nextEl[0]:s.navigation.nextEl;
                                button.click();return before;}''')
                            page.wait_for_timeout(80)
                            after = slider.evaluate('''e=>{const s=e.swiper,n=s.slides[s.activeIndex];
                                return {src:n.querySelector('img')?.src,visible:getComputedStyle(n).visibility,label:n.getAttribute('aria-label')};}''')
                            assert after['src'] != state and after['visible'] == 'visible', (name, after)
                            assert after['label'].endswith(f"/ {metrics['slides']}"), (name, after['label'])
            print(('BASELINE' if args.record_baseline else 'CHECK') + f' {width} {route}', flush=True)
    browser.close()
assert not errors, errors
(out / ('baseline.json' if args.record_baseline else 'results.json')).write_text(json.dumps(results, indent=2), encoding='utf8')
print(f'PASS {len(results)} initialized slider/viewport combinations', flush=True)
