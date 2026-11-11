"""Check the opening title and photography on both brands via project-root Live Server."""
import asyncio
from pathlib import Path
import sys

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/") + "/"
EXISTING = ",".join((
    ".regional-hero", ".concept-hero", ".concept-contact-banner", ".ceo-banner-slider", ".ceo-booking-banner-filter",
    ".ceo-service-text-and-image", ".ceo-location-banner", ".ceo-office-banner-slider",
    ".wise-common-banner", ".workwise-space-detail-banner-slider", ".workwise-location-detail-banner-slider",
    ".content-area:has(.product_title)", ".loc-top", ".loc-hero",
))


async def inspect(page, path):
    try:
        response = await page.goto(BASE + path,wait_until="domcontentloaded")
        assert response.ok, path
    except Exception as error:
        if "ERR_ABORTED" not in str(error):
            raise
        # Legacy aliases immediately redirect to the retained canonical page.
        await page.wait_for_load_state("domcontentloaded")
        await page.wait_for_timeout(500)
    return await page.evaluate("""async existing=>{
      const main=document.querySelector('main');
      const hero=main.querySelector('.interior-hero') || main.querySelector(existing);
      if (!hero) throw Error('Missing hero');
      const title=[...hero.querySelectorAll('h1,.display2,.heading3,h2,h3,h4,h5')]
        .find(e=>e.textContent.trim() && e.offsetHeight);
      if (!title) throw Error('Missing title');
      const box=title.getBoundingClientRect();
      if (box.bottom<=0 || box.top>=innerHeight || box.right>innerWidth+2 || box.left < -2)
        throw Error('Title outside viewport: '+JSON.stringify(box));
      const images=[...hero.querySelectorAll('img')].filter(i=>i.offsetWidth>=100 && i.offsetHeight>=75);
      if (!images.length) throw Error('Missing workspace photograph');
      await Promise.all(images.map(image=>image.decode()));
      if (hero.matches('.interior-hero')) {
        if (main.querySelectorAll('.interior-hero').length!==1 || !hero.contains(document.getElementById(hero.getAttribute('aria-labelledby'))))
          throw Error('Duplicate hero or missing accessible title');
        if (document.documentElement.scrollWidth>innerWidth+1) throw Error('Horizontal overflow');
        if (getComputedStyle(title).color!=='rgb(255, 255, 255)') throw Error('Low-contrast title');
      }
      return Number(hero.matches('.interior-hero'));
    }""",EXISTING)


async def run():
    paths = [p.relative_to(ROOT).as_posix() for brand in ("ceosuite","workwise")
             for p in sorted((ROOT / brand).rglob("*.html")) if "partials" not in p.parts]
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        for width in (1440,390):
            context = await browser.new_context(viewport={"width":width,"height":850},reduced_motion="reduce",
                                                is_mobile=width==390,has_touch=width==390)
            await context.route("https://**/*",lambda route:route.abort())
            jobs = iter(paths)
            failures = []
            async def worker():
                page = await context.new_page()
                new = 0
                for path in jobs:
                    try:
                        new += await inspect(page,path)
                    except Exception as error:
                        failures.append((path,str(error).splitlines()[0]))
                await page.close()
                return new
            count = sum(await asyncio.gather(*(worker() for _ in range(3))))
            print(f"{width}px: {len(paths)} pages, {count} new heroes, failures: {failures}",flush=True)
            await context.close()
            assert not failures
        await browser.close()


if __name__ == "__main__":
    asyncio.run(run())
