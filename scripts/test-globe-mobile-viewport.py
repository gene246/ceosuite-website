"""Check viewport width on every animation frame while real globe previews cycle."""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
engine = os.environ.get("TEST_BROWSER", "chromium")
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    for width in (320, 393, 430):
        for route in ("/ceosuite/", "/workwise/workplace-solution-landing-page.html"):
            page = browser.new_page(viewport={"width": width, "height": 844}, device_scale_factor=3,
                                    is_mobile=True, has_touch=True, reduced_motion="no-preference")
            page.route("https://**/*", lambda request: request.continue_() if request.request.url.startswith(base + "/") else request.abort())
            page.goto(base + route, wait_until="domcontentloaded")
            globe = page.locator(".atlas-map")
            globe.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
            stats = globe.evaluate("""async (map,width) => {
                const states = [];
                let worst = 0, frames = 0, activePin = '', openedAt = 0, previewYaw, previewTravel = 0;
                const start = performance.now();
                while (performance.now() - start < 9000) {
                    await new Promise(requestAnimationFrame);
                    const current = map.querySelector('.atlas-pin-preview')?.getAttribute('aria-label') || '';
                    if(states.at(-1)!==current) states.push(current);
                    const now = performance.now();
                    if (current !== activePin) {
                        activePin = current;
                        openedAt = now;
                        previewYaw = undefined;
                    }
                    if (current && now - openedAt >= 650) {
                        const yaw = Number(map.dataset.yaw);
                        previewYaw ??= yaw;
                        previewTravel = Math.max(previewTravel, Math.abs(yaw - previewYaw));
                    }
                    const viewport = visualViewport;
                    worst = Math.max(worst, Math.abs(innerWidth-width),
                        Math.abs(document.documentElement.scrollWidth-width),
                        Math.abs(viewport.width-width), Math.abs(viewport.offsetLeft), Math.abs(scrollX));
                    frames++;
                }
                return {states,worst,frames,previewTravel};
            }""", width)
            assert stats["worst"] <= 1 and len(stats["states"]) >= 4, (engine, width, route, stats)
            if route == "/ceosuite/":
                assert stats["previewTravel"] > 0.005, (engine, width, route, stats)
            print(engine, width, route, stats, flush=True)
            page.close()
    browser.close()
