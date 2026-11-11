"""Check the workspace pricing cards on project-root Live Server."""
import sys
from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/")
PRICES = ["800", "100", "54", "75"]


def check(page, mobile):
    page.add_init_script("""window.rolls = []; window.shines = 0; window.arrivals = [];
        const animate = Element.prototype.animate;
        Element.prototype.animate = function(frames, options) {
            if (options?.id === 'workspace-price-roll') rolls.push(this.textContent.split('\\n').at(-1));
            const animation = animate.call(this, frames, options);
            if (this.matches('.ceo-premium-workspace a.group,.plan-grid article')) {
                queueMicrotask(() => {
                    if (animation.id === 'workspace-card') arrivals.push(this.getAttribute('href'));
                });
            }
            return animation;
        };
        document.addEventListener('animationstart', event => {
            if (event.animationName === 'workspace-price-shine') shines++;
        });""")
    page.goto(BASE + ("/ceosuite/home.html" if mobile else "/ceosuite/"))
    page.keyboard.press("Escape")
    prices = page.locator(".workspace-price")
    assert prices.all_text_contents() == PRICES
    cards = page.locator(".ceo-premium-workspace a.group")
    layout = cards.evaluate_all("""cards=>cards.map(card=>{
        const list=card.querySelector(':scope > ul');
        return [card.offsetHeight,list.children.length,
            list.lastElementChild.getBoundingClientRect().bottom <= card.getBoundingClientRect().bottom];
    })""")
    assert len({height for height, _, _ in layout}) == 1
    assert [count for _, count, _ in layout] == [5, 5, 4, 4]
    assert all(fits for _, _, fits in layout)
    offsets = cards.evaluate_all("cards=>cards.map(c=>new DOMMatrix(getComputedStyle(c).transform).m41)")
    assert all(x < 0 for x in offsets[:2]) and all(x > 0 for x in offsets[2:]), offsets
    widths = prices.evaluate_all("es=>es.map(e=>e.offsetWidth)")
    assert page.evaluate("rolls.length") == 0
    for index, amount in enumerate(PRICES):
        price = prices.nth(index)
        if mobile:
            price.evaluate("(e,i)=>e.closest('.swiper').swiper.slideTo(i,0)", index)
        price.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        if index == 0:
            reels = price.locator(".price-reels")
            expect(reels).to_have_attribute("aria-hidden", "true")
            # The overlay takes exactly the space reserved by the real digits.
            assert reels.evaluate("r=>Math.abs(parseFloat(getComputedStyle(r).width) - [...r.children].reduce((w,s)=>w+parseFloat(getComputedStyle(s).width),0)) < 1")
        page.wait_for_function("n=>rolls.length>=n", arg=sum(map(len, PRICES[:index+1])))
        expect(price).to_have_text(amount)
    assert page.evaluate("rolls.join('')") == "".join(PRICES)
    assert page.evaluate("arrivals") == cards.evaluate_all("cs=>cs.map(c=>c.getAttribute('href'))")
    page.wait_for_function("""[...document.querySelectorAll('.ceo-premium-workspace a.group')]
        .every(c=>getComputedStyle(c).transform==='none')""")
    assert prices.evaluate_all("es=>es.map(e=>e.offsetWidth)") == widths
    card = page.locator(".ceo-premium-workspace a.group").last
    if not mobile:
        card.hover()
        expect(card.locator("h6")).to_have_css("color", "rgb(255, 255, 255)")
        page.wait_for_function("shines===1")
        page.wait_for_function("""!document.getAnimations().some(a=>a.animationName==='workspace-price-shine' && a.playState==='running')""")
        assert page.evaluate("shines") == 1
        page.mouse.move(0, 0)
        card.hover()
        page.wait_for_function("shines===2")
    expect(card).to_have_attribute("href", "co-working.html")
    page.evaluate("scrollTo({top:0,behavior:'instant'})")
    prices.last.scroll_into_view_if_needed()
    assert page.evaluate("rolls.length") == sum(map(len, PRICES))
    page.emulate_media(reduced_motion="reduce")
    page.reload()
    prices.first.scroll_into_view_if_needed()
    if not mobile:
        page.locator(".ceo-premium-workspace a.group").first.hover()
    page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    assert prices.all_text_contents() == PRICES
    assert page.evaluate("rolls.length===0 && shines===0 && arrivals.length===0")
    assert cards.first.evaluate("e=>getComputedStyle(e).transform==='none' && getComputedStyle(e).opacity==='1'")


def check_workwise(page, mobile):
    for path, count in (("index",4), ("workplace-solution-landing-page",4), ("spaces",4), ("space",4), ("booking",3)):
        page.emulate_media(reduced_motion="no-preference")
        page.goto(f"{BASE}/workwise/{path}.html")
        page.keyboard.press("Escape")
        cards = page.locator(".wise-workspace-card")
        prices = cards.locator(".workspace-price")
        expect(prices).to_have_count(count)
        assert len(set(cards.evaluate_all("es=>es.map(e=>e.offsetHeight)"))) == 1
        prices.last.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        page.wait_for_function("rolls.length>0")
        expect(cards.last).not_to_have_attribute("data-price-enter","")
        expect(prices.last.locator(".price-reels")).to_have_count(0)
        if not mobile:
            cards.last.hover()
            assert prices.last.evaluate("e=>getComputedStyle(e,'::after').animationName") == "wise-price-shine"


def check_compare_plans(page, mobile):
    page.goto(f"{BASE}/ceosuite/compare-plans.html")
    page.keyboard.press("Escape")
    cards = page.locator(".plan-grid article")
    expect(cards).to_have_count(4)
    for card in cards.all():
        card.scroll_into_view_if_needed()
        expect(card).not_to_have_attribute("data-price-enter", "")
    page.wait_for_function("arrivals.length===4 && rolls.length===7")
    expect(cards.locator(".plan-price")).to_have_text([
        "Singapore from SGD 800/mo", "Singapore from SGD 54/mo",
        "Singapore from SGD 75/day", "Price on enquiry"
    ])
    if not mobile:
        cards.first.hover()
        page.wait_for_function("shines===1")
    for width, rows in ((1440, 1), (768, 2), (390, 4)):
        page.set_viewport_size({"width": width, "height": 850})
        assert cards.evaluate_all("cs=>new Set(cs.map(c=>c.offsetTop)).size") == rows
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            mobile = width == 390
            page = browser.new_page(viewport={"width": width, "height": 850}, is_mobile=mobile, has_touch=mobile)
            page.route("https://**/*", lambda route: route.abort())
            check(page, mobile)
            check_workwise(page, mobile)
            check_compare_plans(page, mobile)
            print(f"{width}px pricing motion passed", flush=True)
            page.close()
        browser.close()
