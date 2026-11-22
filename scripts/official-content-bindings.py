"""Explicit copy bindings for components redesigned since the original import.

Selectors select text only. The existing component markup/behavior is retained.
Every replacement must come from a captured official page, never authored copy.
"""


def block(name):
    return '//*[@block-name="' + name + '"]'


def interface_sources(brand):
    if brand != 'workwise':
        return {}
    spaces = '(//header//a[contains(@href,"/spaces/") or contains(@href,"/space/")])[1]'
    about = '(//header//a[contains(@href,"/why-choose-us/")]/ancestor::li[ul])[1]/a[1]'
    paths = {
        'Our spaces': spaces, 'Explore all spaces': spaces, 'Find your space': spaces,
        'Good to know': about, 'Get to know us': about,
        'Explore Hong Kong': '(//header//a[contains(@href,"/location-work-wise/")])[1]',
        'Explore our locations': '(//header//a[contains(@href,"/location-work-wise/")])[1]',
        'Why Work Wise?': '(//header//a[contains(@href,"/why-choose-us/")])[last()]',
        'Stories & ideas': '(//header//a[contains(@href,"/blogs/")])[1]',
        'FAQs': '(//header//a[contains(@href,"/faqs/")])[1]',
        'Partner with us': '(//header//a[contains(@href,"/property-owner/")])[1]',
        'Come take a look': '(//header//a[contains(@href,"/book-a-tour/")])[1]',
        'Take a look around': '(//header//a[contains(@href,"/book-a-tour/")])[1]',
        'Come say hello': '(//header//a[contains(@href,"/get-in-touch/")])[1]',
        'Let’s talk': '(//header//a[contains(@href,"/get-in-touch/")])[1]',
    }
    return paths


def bindings(brand, page):
    rows = []
    def bind(target, source, **options):
        rows.append(dict(target=target, source=source, **options))
    if brand == 'ceosuite':
        if page in ('index.html', 'home.html'):
            bind('#home-title', '(' + block('ceo-banner-video') + '//h1 | ' + block('ceo-banner-video') + '//h1/following-sibling::p)[normalize-space()][1]')
            bind('.concept-deck', '(' + block('ceo-trust-by-counter') + '//h5)[1]')
            bind('.concept-kicker', '(//meta[@property="og:site_name"]/@content)[1]')
            bind('.flow-next h2', '(' + block('ceo-location-near-you') + '//h5)[1]')
            for i in range(1, 3):
                bind(f'.company-profile > p:nth-of-type({i})', '(' + block('ceo-text-and-image') + '//p)[normalize-space()][' + str(i) + ']')
            bind('.company-profile > p:nth-of-type(3)', '(' + block('ceo-vision-mission') + '//p)[3]', sourcePage='about-us.html')
            bind('.flow-workwise p', '(' + block('ceo-two-columns-card-with-image') + '//p)[2]', sourcePage='our-brands.html')
            for key, slug in [('serviced-office','serviced-office'),('conference-facilities','conference-facilities'),('virtual-offices','virtual-offices'),('co-working','co-working')]:
                source = '(' + block('ceo-premium-workspace') + '//a[contains(@href,"/' + slug + '/")])[1]'
                bind('.ceo-premium-workspace a[aria-labelledby="workspace-' + key + '"] p', source + '//p', format='price')
        if page == 'our-brands.html':
            bind('main h1', '(' + block('ceo-text-and-image-banner') + '//p)[1]')
            bind('.brands-intro', '(' + block('ceo-two-columns-card-with-image') + '//p)[1]')
            bind('.brands-hero-note', '(' + block('ceo-two-columns-card-with-image') + '//h5)[1]')
        if page == 'compare-plans.html':
            bind('main > p', '(' + block('ceo-office-banner-slider') + '//p)[1]')
            for i, path in [(3, '/html/body/div[1]/div[1]/main/div/div/div/div/div[2]/div[3]/div[1]/div/p'), (4, '/html/body/div[1]/div[1]/main/div/div/div/div/div[2]/div[3]/div[3]/div/p'), (6, '/html/body/div[1]/div[1]/main/div/div/div/div/div[2]/div[1]/div/div/p')]:
                bind(f'.plan-faq details:nth-of-type({i}) p', path, sourcePage='frequently-asked-questions.html')
            for i, slug in [(1,'serviced-office'),(2,'virtual-offices'),(3,'co-working')]:
                bind(f'.plan-grid article:nth-child({i}) .plan-price', '(' + block('ceo-premium-workspace') + '//a[contains(@href,"/' + slug + '/")]//p)[1]', sourcePage='index.html', format='price')
        if page == 'careers.html':
            bind('.careers-kicker', '(//meta[@property="og:site_name"]/@content)[1]')
            bind('#careers-title', '(' + block('ceo-text-and-image-banner') + '//h1 | ' + block('ceo-text-and-image-banner') + '//p)[normalize-space()][1]')
            bind('.careers-message > p:not(.careers-kicker)', '(' + block('common-text-button') + '//p)[1]')
            bind('.careers-cta', '(' + block('common-text-button') + '//a | ' + block('common-text-button') + '//button)[1]')
        if page == 'locations.html':
            bind('.js-hero-title', '(' + block('ceo-location-near-you') + '//h5)[1]', sourcePage='index.html')
            bind('.js-hero-subtitle', '(//header//li[.//a[contains(@href,"/location-listing/")]]/a)[1]', sourcePage='index.html')
        if page.startswith('location-listing/'):
            bind('.js-hero-title', '(' + block('ceo-location-banner') + '//h1)[1]')
            bind('.js-hero-subtitle', '(' + block('ceo-location-banner') + '//p)[1]')
        if page == 'about-us.html':
            bind('.about-eyebrow', '(//header//a[contains(@href,"/about-us/")])[1]')
            bind('.about-hero-description', '(' + block('ceo-vision-mission') + '//p)[normalize-space()][1]')
        if page == 'partner-page.html':
            bind('#partner-title', '(' + block('ceo-text-and-image-banner') + '//p)[normalize-space()][1]')
            bind('.partner-summary', '(' + block('ceo-partner-image-and-text') + '//p)[normalize-space()][1]')
            bind('.partner-eyebrow', '(//header//a[contains(@href,"/partner-page/")])[1]')
            bind('.partner-note', '(' + block('ceo-partner-image-and-text') + '//p)[normalize-space()][3]')
            bind('.partner-landing-photo figcaption span:first-child', '(' + block('ceo-partner-image-and-text') + '//h5)[1]')
            bind('.partner-landing-photo figcaption span:last-child', '(' + block('ceo-partner-image-and-text') + '//p)[normalize-space()][last()]')
    if brand == 'workwise':
        # Keep the redesigned navigation/footer, and use the original labels.
        for target, slug in [('.ww-nav details:nth-of-type(1) > summary', 'spaces'), ('.ww-nav details:nth-of-type(2) > summary', 'location-work-wise'), ('.ww-nav details:nth-of-type(3) > summary', 'why-choose-us'), ('.ww-nav > a.ww-button', 'book-a-tour'), ('.ww-nav > a:not(.ww-button)', 'get-in-touch')]:
            source = '(//header//a[contains(@href,"/' + slug + '/")])[1]'
            if slug == 'spaces':
                source = interface_sources(brand)['Our spaces']
            elif slug == 'why-choose-us':
                source = interface_sources(brand)['Good to know']
            bind(target, source)
        for target, slug in [('.ww-footer-grid > div:nth-child(1) h2','spaces'),('.ww-footer-grid > div:nth-child(2) h2','why-choose-us'),('.ww-footer-grid > div:nth-child(3) h2','get-in-touch')]:
            bind(target, '(//header//a[contains(@href,"/' + slug + '/")])[1]')
        if page == 'index.html':
            hero = block('workwise-content-with-background')
            cards = block('wise-service-spaces-card-v3')
            ready = block('wise-ready-to-work')
            faq = block('ceo-faq')
            bind('#ww-home-title', '(' + hero + '//h1)[1]/following-sibling::p[1] | (' + hero + '//h1)[1]/following-sibling::code[1]')
            bind('.ww-hero-copy > p:not(.ww-kicker)', '(' + hero + '//div[contains(@class,"text-body-medium")]//p)[1]')
            bind('.ww-kicker', '(//meta[@property="og:site_name"]/@content)[1]')
            bind('#find-your-space .ww-section-heading h2', '(' + cards + '//h4)[1]')
            bind('#find-your-space .ww-section-heading p', '(' + cards + '//p)[1]')
            bind('.ww-good-intro h2', '(' + block('workwise-commitments-list') + '//h4)[1]')
            bind('.ww-good-intro p', '(' + block('workwise-commitments-list') + '//p)[1]')
            for i in range(1, 5):
                bind(f'.ww-ribbon-track > span:nth-of-type({i})', f'({hero}//h6)[{i}]')
            for target, source in [(1,4),(2,1),(3,5),(4,2)]:
                bind(f'.ww-benefits > div:nth-child({target}) h3', f'({hero}//h6)[{source}]')
            for i, text in [(1,'All-inclusive, no surprises'),(2,'Ready in minutes'),(4,'24 hours, 7 days a week')]:
                bind(f'.ww-benefits > div:nth-child({i}) p', '(' + block('workwise-commitments-list') + '//*[normalize-space(text())="' + text + '"])[1]')
            bind('.ww-benefits > div:nth-child(3) p', '(' + ready + '//h6)[2]/following-sibling::*[1]')
            bind('.ww-community-copy h2', '(' + ready + '//h6)[1]')
            bind('.ww-community-copy p', '(' + ready + '//h6)[1]/following-sibling::*[1]')
            bind('.ww-faq-intro h2', '(' + faq + '//h5)[1]')
            bind('.ww-faq-intro > p', '(' + faq + '//h5)[1]/following-sibling::*[1]')
            bind('.ww-final h2', '(' + ready + '//h4)[1]')
            bind('.ww-final p', '(' + ready + '//h4)[1]/following-sibling::*[1]')
            bind('.ww-hero-actions > a:first-child', '(' + block('ceo-landing-banner') + '//a)[1]')
            bind('.ww-hero-actions > a:last-child', '(//header//a[contains(@href,"/book-a-tour/")])[1]')
            bind('.ww-final > a:first-of-type', '(//header//a[contains(@href,"/book-a-tour/")])[1]')
            bind('.ww-final > a:last-of-type', '(//header//a[contains(@href,"/get-in-touch/")])[1]')
            bind('.ww-community-copy > a', '(//header//a[contains(@href,"/why-choose-us/")])[last()]')
            bind('.ww-locations ~ p', '(' + ready + '//p)[1]')
            bind('.ww-section:has(.ww-locations) .ww-section-heading h2', '(//header//a[contains(@href,"/location-work-wise/")])[1]')
            bind('.ww-price-note', '(' + block('workwise-commitments-list') + '//*[normalize-space(text())="Pay only for what you use"])[1]')
            for i in range(1, 5):
                bind(f'.ww-faqs > details:nth-child({i}) > summary', f'({faq}//*[contains(concat(" ",normalize-space(@class)," ")," faq-content ")])[{i}]/p[1]')
                bind(f'.ww-faqs > details:nth-child({i}) > p', f'({faq}//*[contains(concat(" ",normalize-space(@class)," ")," faq-answer ")])[{i}]//p')
            for i, key in enumerate(['coworking', 'private-offices', 'meeting-room', 'virtual-office'], 1):
                # Follow the active tab, including after the existing script rebuilds it.
                when = f'[data-space-tab="{key}"][aria-selected="true"]'
                card = f'({cards}//h6)[{i}]/ancestor::div[contains(@class,"2xl:p-5")][1]'
                bind('[data-space-title]', f'({cards}//h6)[{i}]', when=when)
                bind('[data-space-copy]', f'({card}//p)[1]', when=when)
                bind('[data-space-label]', f'({cards}//h6)[{i}]', when=when)
                bind('[data-space-price]', f'({cards}//h5)[{i}]', when=when)
                for j in range(1, 4):
                    bind(f'[data-space-perks] li:nth-child({j})', f'({card}//li)[{j}]', when=when)
        if page == 'spaces.html':
            src = block('wise-space-listing')
            bind('.ww-directory-heading h2', '(' + src + '//h4)[1]')
            bind('.ww-directory-heading p', '(' + src + '//p)[1]')
            for i in range(1, 5):
                card = f'({src}//h6)[{i}]/ancestor::div[contains(@class,"4xl:p-6")][1]'
                bind(f'.ww-directory-card:nth-child({i}) .ww-directory-image > span', f'({src}//h6)[{i}]')
                bind(f'.ww-directory-card:nth-child({i}) .ww-directory-copy > h3', f'({src}//h6)[{i}]')
                bind(f'.ww-directory-card:nth-child({i}) .ww-directory-copy > p', f'({src}//h6)[{i}]/following-sibling::div[1]')
                for j in range(1, 4):
                    bind(f'.ww-directory-card:nth-child({i}) li:nth-child({j})', f'({card}//li)[{j}]')
        for name in ['blogs.html', 'faqs.html', 'why-choose-us.html', 'property-owner.html']:
            if page != name:
                continue
            source = block('wise-common-banner')
            if page == 'faqs.html':
                source = block('ceo-faq')
            if page == 'blogs.html':
                source = block('ceo-blogs_list')
            bind('#ww-editorial-title', '(' + source + '//h1 | ' + source + '//h4 | ' + source + '//p)[normalize-space()][1]')
    return rows
