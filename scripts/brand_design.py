"""Apply the two supplied concept boards to the localized, editable pages."""
from html import escape
from pathlib import Path, PurePosixPath
from urllib.parse import unquote
import re
from lxml import etree, html


ARCHIVE = Path(__file__).resolve().parents[1] / "mirror"
# The public site and the Singapore CMS assign different URLs to the same buildings.
OFFICIAL_LOCATIONS = {
    "athenee-tower":"bangkok-athenee-tower", "axa-tower":"jakarta-axa", "axiata-tower":"kuala-lumpur-axiata-tower",
    "centennial-tower":"centennial-tower", "chinachem-tower":"chinachem-tower",
    "hyundai-i-park-tower":"seoul-hyundai-i-park-tower", "indonesia-stock-exchange":"jakarta-stock-exchange",
    "k11-atelier-victoria-dockside":"hongkong-k11-atelier", "kyobo-building-2":"seoul-kyobo-building",
    "lkg-tower":"office-space-for-rent-manila", "lotte-center":"hanoi-lotte-center",
    "lotte-center-copy":"ho-chi-minh-vietcombank-tower", "lujiazui-finance-plaza":"shanghai-lujiazui-financial-plaza",
    "menara-maxis-26th":"kuala-lumpur-maxis-26th", "menara-maxis-36th":"kuala-lumpur-maxis-36th",
    "nan-fung-tower":"nanfung-tower", "one-pacific-place":"jakarta-one-pacific-place",
    "parnas-tower":"seoul-gangnam-parnas-tower", "ping-an-finance-center":"ping-an-finance-center",
    "q-sentral":"kuala-lumpur-q-sentral", "sahid-sudirman-center":"jakarta-sahid-sudirman-centre",
    "shanghai-puxi-hong-kong-new-world":"shanghai-puxi-hong-kong-new-world-tower",
    "shanghai-world-financial-centre":"shanghai-world-financial-centre",
    "sunshine-financial-center":"sunshine-financial-center", "the-exchange-twin-towers":"beijing-the-exchange-twin-tower",
}


def building_contacts(main, slug):
    key = OFFICIAL_LOCATIONS.get(slug.removeprefix("location/"))
    section = block(main, "ceo-location-detail-map")
    if not key or section is None:
        return
    source = html.parse(str(ARCHIVE / "www.ceosuite.com/locations" / key / "index.html"))
    actions = etree.Element("div", {"class":"building-contacts"})
    for phone in source.xpath('//*[contains(@class,"how-to-reach")]//a[starts-with(@href,"tel:")]'):
        label = " ".join(phone.text_content().split())
        if re.fullmatch(r"[+\d() .–-]+", label):
            href = "tel:" + re.sub(r"[^+\d]", "", label)
            etree.SubElement(actions, "a", href=href).text = "Call " + label
            for number in main.xpath('.//*[@block-name="ceo-location-detail"]//img[@alt="phone"]/following-sibling::div[1]'):
                number.tag = "a"
                number.set("href", href)
                number.text = label
    directions = source.xpath('string(//p[@class="get-directions"]/a/@href)')
    if directions.startswith(("https://www.google.com/maps/", "https://maps.app.goo.gl/", "https://goo.gl/maps/")):
        etree.SubElement(actions, "a", href=directions, target="_blank", rel="noopener").text = "Get directions"
    if len(actions):
        section.xpath("(.//h5|.//h2)[1]")[0].addnext(actions)


def block(main, name):
    return next((node for node in main if name in node.get("class", "").split()), None)


def restore_company_content(main):
    """Bring the production homepage's service descriptions into the Singapore layout."""
    source = html.parse(str(ARCHIVE / "www.ceosuite.com/index.html"))
    intro = block(main, "ceo-text-and-image")
    if intro is not None:
        more = etree.Element("details", {"class": "company-profile"})
        etree.SubElement(more, "summary").text = "Who we are"
        for paragraph in source.xpath('//h2[normalize-space(.)="WHO WE ARE"]/../p[normalize-space(.)]'):
            etree.SubElement(more, "p").text = " ".join(paragraph.text_content().split())
        action = intro.xpath(".//a")[0]
        more.tail = (action.getprevious().tail if action.getprevious() is not None else action.getparent().text) or "\n"
        action.addprevious(more)
    solutions = block(main, "ceo-premium-workspace")
    if solutions is None:
        return
    for price in solutions.xpath(".//a//p[not(*)]"):
        match = re.fullmatch(r"(From SGD\s+)([0-9][0-9,.]*)(/\w+)", price.text or "")
        if match:
            price.text = match[1]
            amount = etree.SubElement(price, "span", {"class": "workspace-price"})
            amount.text, amount.tail = match[2], match[3]
    for heading in source.xpath('//h4[normalize-space(.)="suitable for"]'):
        column = heading.getparent()
        slug = column.xpath("string(.//a/@href)").split("/")[0]
        for card in solutions.xpath(".//a[@href=$path]", path=slug+".html"):
            listing = etree.Element("ul", {"class": "workspace-audience", "aria-label": "Suitable for", "role": "list"})
            for item in column.xpath('./ul[1]/li'):
                etree.SubElement(listing, "li").text = " ".join(item.text_content().split())
            card.append(listing)
            title = card.find(".//h6")
            if title is not None:
                title.set("id", "workspace-" + slug)
                card.set("aria-labelledby", title.get("id"))
            button = card.find(".//button")
            price = card.find(".//button//p")
            if price is not None:
                button.getparent().replace(button, price)
    support = etree.Element("section", {"class": "company-services", "aria-labelledby": "business-support-title"})
    etree.SubElement(support, "h2", id="business-support-title").text = "Business support services"
    grid = etree.SubElement(support, "div")
    for card in source.xpath('//a[h3 and p and contains(@href,"services/")]'):
        item = etree.SubElement(grid, "article")
        etree.SubElement(item, "h3").text = card.findtext("h3").strip()
        listing = etree.SubElement(item, "ul")
        for service in card.xpath("./p/text()[normalize-space()]"):
            etree.SubElement(listing, "li").text = service.strip()
    etree.SubElement(support, "a", href="services.html").text = "Explore business support services"
    solutions.addnext(support)


def virtual_tours(main, slug):
    # The Singapore homepage publishes exactly these three building/model pairs.
    offices = {"centennial-tower": "Singapore – Centennial Tower",
               "k11-atelier-victoria-dockside": "Hong Kong – K11 Atelier Victoria Dockside",
               "lujiazui-finance-plaza": "China – Shanghai Lujiazui Finance Plaza"}
    original = block(main, "ceo-virtual-tour-matter-port")
    if original is None and not (slug.startswith("location/") and slug.split("/")[1] in offices):
        return
    if original is not None:
        options = original.xpath(".//li[@data-url]")
    else:
        home_source = ARCHIVE / "prelive.ceosuite.com/en-sg/index.html"
        options = html.parse(str(home_source)).xpath('//li[@data-url and contains(@data-url,"my.matterport.com")]')
    tour_urls = {o.text_content().strip(): o.get("data-url") for o in options}
    names = list(offices.values()) if original is not None else [offices[slug.split("/")[1]]]
    viewer = etree.Element("section", {"class": "office-tour", "id":"virtual-tour", "aria-labelledby":"tour-title"})
    etree.SubElement(viewer, "h2", id="tour-title").text = "3D virtual tour"
    controls = etree.SubElement(viewer, "div", {"class": "office-tour-controls"})
    if len(names) > 1:
        label = etree.SubElement(controls, "label")
        label.text = "Choose an office"
        select = etree.SubElement(label, "select", {"data-tour-office": ""})
        for name in names:
            etree.SubElement(select, "option", value=tour_urls[name]).text = name
    else:
        etree.SubElement(controls, "p").text = names[0]
    etree.SubElement(controls, "a", href=tour_urls[names[0]], target="_blank", rel="noopener").text = "Open tour in Matterport"
    etree.SubElement(viewer, "iframe", src=tour_urls[names[0]], title="3D virtual tour · "+names[0],
                     loading="lazy", allow="autoplay; fullscreen; xr-spatial-tracking", allowfullscreen="")
    if original is not None:
        original.getparent().replace(original, viewer)
        actions = main.find('.//*[@class="concept-actions"]')
        etree.SubElement(actions, "a", href="#virtual-tour").text = "Take a 3D tour"
    else:
        overview = block(main, "ceo-location-detail")
        overview.addnext(viewer)
        nav = block(main, "concept-section-nav")
        nav.insert(1, html.fragment_fromstring('<a href="#virtual-tour">3D tour</a>'))


def home(main, brand):
    ceo = brand == "ceosuite"
    original = block(main, "ceo-banner-video" if ceo else "ceo-landing-banner")
    if original is None:
        return
    if ceo:
        destinations = {"Centennial-Tower": "centennial-tower", "K11-Victoria": "k11-atelier-victoria-dockside",
                        "Lujiazui-Finance": "lujiazui-finance-plaza"}
        photos = [(img.get("src"), PurePosixPath(img.get("src")).stem.split("-", 1)[-1]
                   .replace("-scaled", "").replace("-", " "))
                  for img in original.xpath('.//img[contains(@src,"/uploads/")]')]
        photos.sort(key=lambda item: "10-Centennial" not in item[0])
        title = original.xpath("string(.//h1)").strip()
        description = "Serviced Offices, Virtual Offices &amp; Workspace Solutions Across Asia"
        actions = '<a href="locations.html">Find a workspace</a><a href="office-services.html">Our solutions</a>'
        eyebrow = "CEO SUITE · Asia Pacific"
    else:
        photos = [("img/uploads/sites/2/2026/06/1-2-scaled.webp", "Coworking · Hong Kong"),
                  ("img/uploads/sites/2/2026/06/Private-Office-scaled.jpeg", "Private offices · Hong Kong"),
                  ("img/uploads/sites/2/2026/06/Meeting-Room-scaled.jpeg", "Meeting rooms · Hong Kong")]
        title = "Work Differently"
        description = "Flexible Coworking, Private Offices, Meeting Rooms &amp; Virtual Offices"
        actions = '<a href="booking.html">Book your space</a><a href="get-in-touch.html">Get in touch</a>'
        eyebrow = "Book workspace by the hour, day or month"
    photos = list(dict.fromkeys(photos))
    accent = "Serviced Offices" if ceo else "Differently"
    headline = escape(title).replace(accent, "<em>"+accent+"</em>", 1)
    hero = html.fragment_fromstring(f'''<section class="concept-hero" aria-labelledby="home-title">
      <div class="concept-intro"><p class="concept-kicker">{eyebrow}</p>
      <h1 id="home-title">{headline}</h1><p class="concept-deck">{description}</p>
      <div class="concept-actions">{actions}</div></div>
      <figure class="workspace-gallery" aria-label="Workspace photographs" aria-roledescription="carousel">
      <div class="gallery-stage"><div class="concept-photos"></div></div>
      <figcaption class="concept-gallery"><span class="gallery-count" aria-hidden="true">01 / {len(photos):02}</span>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" data-shift="-1" aria-label="Previous workspace photograph">←</button>
      <button type="button" data-shift="1" aria-label="Next workspace photograph">→</button></figcaption></figure>
      </section>''')
    if ceo:
        for control in hero.xpath('.//button[@data-shift]'):
            control.getparent().remove(control)
    photo_strip = hero.find('.//*[@class="concept-photos"]')
    space_pages = ("coworking.html", "private-offices.html", "meeting-room.html")
    for index, (src, caption) in enumerate(photos):
        if ceo:
            office = next((slug for key, slug in destinations.items() if key in src), None)
            destination = f"location/{office}.html" if office else "locations.html"
        else:
            destination = space_pages[index]
        img = etree.SubElement(photo_strip, "img", src=src, alt=caption)
        img.set("data-destination", destination)
        if index:
            img.set("hidden", "")
            img.set("loading", "lazy")
        else:
            img.set("fetchpriority", "high")
            link = hero.find('.//*[@aria-live="polite"]')
            link.tag = "a"
            link.set("href", destination)
            link.text = "Visit "+caption if ceo else caption
    original.getparent().replace(original, hero)
    if ceo:
        finder = html.fragment_fromstring('''<form class="concept-finder js-banner-location-filter-form" action="locations.html">
          <h2>Find your workspace</h2>
          <label>Location<select name="ceo_loc"><option value="">All cities</option></select></label>
          <label>Workspace type<select name="ceo_svc"><option value="">All workspace types</option></select></label>
          <button type="submit">Search <span aria-hidden="true">→</span></button></form>''')
        city_select, service_select = finder.xpath(".//select")
        cities = ["Singapore", "Hong Kong", "Seoul", "Kuala Lumpur", "Jakarta", "Manila", "Bangkok",
                  "Ho Chi Minh City", "Hanoi", "Shanghai", "Beijing", "Hangzhou"]
        for city in cities:
            etree.SubElement(city_select, "option", value=city.lower().replace(" ", "-")).text = city
        for choice in original.xpath('.//input[@name="ceo_svc"]'):
            value = choice.get("value")
            if not any(o.get("value") == value for o in service_select):
                label = choice.getparent().text_content().strip()
                etree.SubElement(service_select, "option", value=value).text = label
        hero.addnext(finder)
        intro = block(main, "ceo-text-and-image")
        if intro is not None:
            finder.addnext(intro)
        stats = block(main, "ceo-trust-by-counter")
        locations = block(main, "ceo-location-near-you")
        if stats is not None and locations is not None:
            locations.addnext(stats)
    else:
        cards = block(main, "wise-service-spaces-card-v3")
        if cards is not None:
            hero.addnext(cards)


def location_nav(main, brand):
    ceo = brand == "ceosuite"
    sections = ([("ceo-location-detail", "Overview"), ("ceo-location-detail-workplace-highlights", "Amenities"),
                 ("ceo-location-detail-available-services", "Workspace options"), ("ceo-location-detail-map", "Location & access")]
                if ceo else [("workwise-location-detail-banner-slider", "Overview"), ("workwise-inclusions", "Amenities"),
                             ("workwise-office-solutions-cards", "Workspace options"), ("workwise-location-map", "Location & access")])
    nav = etree.Element("nav", {"class": "concept-section-nav", "aria-label": "On this page"})
    for key, label in sections:
        section = block(main, key)
        if section is None:
            continue
        section.set("id", section.get("id") or key)
        etree.SubElement(nav, "a", href="#"+section.get("id")).text = label
    if len(nav):
        first = block(main, sections[0][0])
        if first is not None:
            first.addnext(nav)


def directory_rows(main):
    listing = block(main, "wise-available-locations-card")
    if listing is not None:
        for heading in listing.xpath(".//h6"):
            links = heading.xpath("ancestor::a[1]")
            if not links:
                continue
            card = links[0]
            card.getparent().set("data-directory-rows", "")
            card.set("data-directory-row", "")
            heading.getparent().set("data-directory-copy", "")
    listing = block(main, "wise-space-listing")
    if listing is not None:
        for grid in listing.xpath('.//div[contains(@class,"grid-cols-1")]'):
            grid.set("data-space-rows", "")


def policy_paragraph(markup):
    """Promote the recovered policy's standalone labels, keeping the wording and links."""
    titles = {"Age Restriction.", "Intellectual Property Rights", "Prohibitions", "No warranties",
              "General Conditions", "Disclaimer of Liability", "Indemnity", "Variation", "Invalidity",
              "Complaints", "Waiver", "Entire Agreement", "Information Collection", "Use of Information",
              "Cookies", "Security", "Changes to This Privacy Policy", "Contact Us"}
    lines = re.split(r"<br\s*/?>", markup, flags=re.I)
    result, body = [], []
    for line in lines:
        title = re.sub(r"</?(?:strong|b)>", "", line).strip()
        if title in titles:
            if body:
                result.append("<p>" + "<br>".join(body) + "</p>")
                body = []
            result.append("<h2>" + title + "</h2>")
        else:
            body.append(line)
    if not result:
        return "<p>" + markup + "</p>" if html.fragment_fromstring("<p>" + markup + "</p>").text_content().strip() else ""
    if body:
        result.append("<p>" + "<br>".join(body) + "</p>")
    return "".join(result)


def workwise_shop(main, slug, root):
    """WordPress owns the cart and submitted reviews. Keep browsing and enquiries local."""
    hosted = "https://prelive.ceosuite.com/workwise/en-hk/"
    if slug.startswith("product-category/"):
        # Sort orders published by the Hong Kong catalogue at recovery time.
        for item in main.xpath('.//ul[contains(@class,"products")]/li'):
            product = PurePosixPath(item.xpath('string(.//a[1]/@href)')).stem
            amount = item.xpath('string(.//*[contains(@class,"amount")][1])')
            item.set("data-price", re.sub(r"[^\d.]", "", amount))
            popular = ["private-office","coworking-zone","meeting-room"]
            latest = ["meeting-room","private-office","coworking-zone"]
            if product in popular:
                item.set("data-popularity", str(popular.index(product)))
                item.set("data-rating", str(popular.index(product)))
                item.set("data-date", str(latest.index(product)))
    for card in main.xpath('.//a[contains(@class,"add_to_cart_button")]'):
        product_links = card.xpath('ancestor::li[1]//a[contains(@class,"woocommerce-LoopProduct-link")]/@href')
        if product_links:
            product = PurePosixPath(product_links[0]).stem
            card.getparent().replace(card, html.fragment_fromstring(
                '<a class="button" href="'+root+'booking.html?booking_space='+escape(product)+'">Enquire about this space</a>'))
    if not slug.startswith("product/"):
        return
    original = hosted + slug + "/"
    for form in main.xpath('.//form[contains(concat(" ",@class," ")," cart ")]'):
        actions = etree.Element("div", {"class":"workwise-shop-actions"})
        etree.SubElement(actions,"a",href=root+"booking.html?booking_space="+slug.split("/")[1]).text = "Enquire about this space"
        etree.SubElement(actions,"a",href=original).text = "View buying options on Work Wise"
        form.getparent().replace(form,actions)
    for form in main.xpath('.//form[@id="commentform"]'):
        link = etree.Element("a", {"class":"workwise-source-link","href":original+"#respond"})
        link.text = "Write a review on Work Wise"
        form.getparent().replace(form,link)


def solution_index(main):
    panels = {node.get("data-id"):node for node in main.xpath('./div[@data-id and contains(@class,"service-tab-content")]')}
    for button in main.xpath('.//button[contains(@class,"office-service-tabs") and @data-tab]'):
        panel = panels.get(button.get("data-tab"))
        if panel is None:
            continue
        photograph = panel.xpath('.//img[contains(@src,"/uploads/")]/@src')
        label = button.text_content().strip()
        if not photograph or not label:
            continue
        for child in list(button):
            button.remove(child)
        button.text = ""
        etree.SubElement(button, "img", src=photograph[0], alt="", loading="lazy")
        copy = etree.SubElement(button, "span")
        etree.SubElement(copy, "strong").text = label
        etree.SubElement(copy, "small").text = panel.xpath("string(.//h5)").strip()
        etree.SubElement(button, "span", {"aria-hidden":"true"}).text = "→"
        button.set("data-solution-choice", "")
        button.getparent().getparent().getparent().set("data-solution-index", "")


def public_ceo_menu(header, site_root):
    for menu in header.xpath('.//ul[not(ancestor::ul)]'):
        location = menu.find('./li/a[.="Location"]')
        partners = menu.find('./li/a[.="Partners"]')
        company = menu.find('./li/a[.="About Us"]')
        booking = menu.find('./li/a[.="Book Now"]')
        if any(item is None for item in (location, partners, company, booking)):
            continue
        location.text = "Locations"
        compare = etree.Element("li", {"class": "menu-item"})
        etree.SubElement(compare, "a", href=site_root+"compare-plans.html").text = "Compare Plans"
        partners.getparent().addprevious(compare)
        groups = company.getparent().find("ul")
        groups.find("li/ul").append(partners.getparent())
        enquiry = etree.Element("li", {"class": "menu-item"})
        etree.SubElement(enquiry, "a", href=site_root+"contact-us.html#enquiry").text = "Enquire Now"
        booking_item = booking.getparent()
        booking_item.addprevious(enquiry)
        bookings = booking_item.find("ul")
        bookings.remove(bookings.find("li"))
        group = etree.SubElement(groups, "li", {"class": "menu-item menu-item-has-children"})
        etree.SubElement(group, "a", href="#").text = "Bookings"
        group.append(bookings)
        booking_item.getparent().remove(booking_item)


def design_footer(doc, brand):
    for credit in doc.xpath('//footer//a[@href="https://visibleone.com/my/services/website-design/"]'):
        parent = credit.getparent()
        parent.text = (parent.text or "").rstrip().removesuffix("※").rstrip()
        credit.drop_tree()

    for menu in doc.xpath('//footer//div[contains(concat(" ",@class," "), " footer-menu ")]'):
        directory = menu.getparent()
        row = directory.getparent()
        layout = row.getparent()
        layout.classes.add("footer-layout")
        row.classes.add("footer-directory")
        directory.classes.add("footer-groups")
        logo = row[0]
        logo.classes.add("footer-identity")
        legal = layout[-1]
        legal.classes.add("footer-legal")
        if brand == "workwise":
            masthead = row.getnext()
            masthead.classes.add("footer-masthead")
            masthead.insert(0, logo)
            row.addprevious(masthead)
            row[-1].classes.add("footer-community")
        for heading in menu.xpath("./ul/li/a[@href='#']"):
            heading.tag = "span"
            heading.attrib.pop("href")


def comparison_page(doc):
    source = html.parse(str(ARCHIVE / "www.ceosuite.com/compare-plans/index.html"))
    main = doc.find(".//main")
    main.clear()
    main.set("class", "plan-comparison")
    etree.SubElement(main, "h1").text = "Compare Plans"
    etree.SubElement(main, "p").text = source.xpath('string(//*[@id="overview"]//h2/following-sibling::p[1])').strip()
    grid = etree.SubElement(main, "div", {"class": "plan-grid"})
    singapore = html.parse(str(ARCHIVE / "prelive.ceosuite.com/en-sg/index.html"))
    rates = {a.get("href"): a.xpath("string(.//p)").strip()
             for a in singapore.xpath('//*[@block-name="ceo-premium-workspace"]//a')}
    services = {"Serviced Office":"serviced-office", "Virtual Office":"virtual-offices", "Co-working Space":"co-working"}
    for plan in source.xpath('//*[@id="overview"]//li/div[h3]'):
        card = etree.SubElement(grid, "article")
        name = plan.findtext("h3").strip()
        etree.SubElement(card, "h2").text = name
        rate = re.fullmatch(r"From SGD (\d+)/(\w+)", rates.get(services.get(name,"") + "/index.html",""))
        price = etree.SubElement(card, "p", {"class":"plan-price"})
        if rate:
            price.text = "Singapore from SGD "
            amount = etree.SubElement(price, "span", {"class":"workspace-price"})
            amount.text, amount.tail = rate[1], "/" + rate[2]
        else:
            price.text = "Price on enquiry"
        features = etree.SubElement(card, "ul")
        for feature in plan.findall("ul/li"):
            etree.SubElement(features, "li").text = feature.text_content().strip()
        etree.SubElement(card, "a", href="contact-us.html#enquiry").text = "Get a Quote"
    faq = etree.SubElement(main, "section", {"class": "plan-faq"})
    etree.SubElement(faq, "h2").text = "Frequently Asked Questions"
    for question in source.xpath('//*[@id="faq"]//h4'):
        details = etree.SubElement(faq, "details")
        etree.SubElement(details, "summary").text = question.text_content().strip()
        for paragraph in question.getnext().findall("p"):
            details.append(paragraph)
    title = "Compare Plans | CEO SUITE"
    doc.find(".//title").text = title
    for metadata in doc.xpath('//script[@type="application/ld+json"]|//meta[starts-with(@property,"article:") or @property="og:updated_time" or @property="og:image:alt"]'):
        metadata.drop_tree()
    for meta in doc.xpath('//meta[@property="og:title" or @name="twitter:title"]'):
        meta.set("content", title)
    for meta in doc.xpath('//link[@rel="canonical"]|//meta[@property="og:url"]'):
        meta.set("href" if meta.tag == "link" else "content", "https://www.ceosuite.com/compare-plans/")
    for item in doc.xpath('//header//li[contains(@class,"current")]'):
        item.set("class"," ".join(c for c in item.classes if not c.startswith("current")))
        for link in item.xpath('./a[@aria-current]'):
            link.attrib.pop("aria-current")
    for link in doc.xpath('//header//a[contains(@href,"compare-plans.html")]'):
        link.set("aria-current", "page")
        link.getparent().classes.add("current-menu-item")


def floating_whatsapp(doc):
    for previous in doc.xpath('//a[contains(@class,"footer-whatsapp-btn")]'):
        previous.getparent().remove(previous)
    link = etree.SubElement(doc.find("body"), "a", {
        "class": "workspace-whatsapp", "href": "https://wa.me/6580837723",
        "aria-label": "Chat on WhatsApp", "target": "_blank", "rel": "noopener noreferrer"})
    icon = "../shared/site-assets/prelive.ceosuite.com/workwise/wp-content/uploads/sites/2/2026/06/ic_baseline-whatsapp.svg"
    etree.SubElement(link, "img", src=doc.get("data-site-root")+icon, alt="")


def title_case_labels(doc):
    if not doc.get("lang","en").lower().startswith("en"):
        return
    minor = {"a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"}
    labels = doc.xpath('//header//a[not(.//img)] | //footer//a[not(.//img)] | //label | //button | //main//a[not(.//img or .//p or .//h2 or .//h3)]')
    for label in labels:
        value = " ".join(label.text_content().split())
        if not value or len(value)>60 or any(c in value for c in ("@", "://", "?", "{")):
            continue
        for node in label.xpath('.//text()[not(ancestor::svg or ancestor::option or ancestor::textarea or ancestor::script or ancestor::style)]'):
            def capitalize(match):
                word = match[0]
                if not word.islower() or word.lower() in minor and word != value.split()[0]:
                    return word
                return word[0].upper()+word[1:]
            result = re.sub(r"[A-Za-z][A-Za-z’']*", capitalize, str(node))
            if result != node:
                setattr(node.getparent(), "tail" if node.is_tail else "text", result)


def apply_design(doc, brand, slug, stylesheet):
    if slug in ("terms-of-use", "privacy-policy"):
        for paragraph in doc.xpath('//main//div[contains(concat(" ",@class," ")," common-content ") or contains(concat(" ",@class," ")," workwise-common-content ")]/p[not(@*)]'):
            original = html.tostring(paragraph, encoding="unicode", with_tail=False)
            formatted = policy_paragraph(original[3:-4])
            if formatted != original:
                for element in html.fragments_fromstring(formatted):
                    paragraph.addprevious(element)
                paragraph.getparent().remove(paragraph)
    etree.SubElement(doc.find("head"), "link", rel="stylesheet", href=stylesheet)
    etree.SubElement(doc.find("head"), "link", rel="stylesheet", href=stylesheet.replace("brand-design.css", "ivory-theme.css"))
    doc.set("data-theme", "ivory")
    doc.set("data-page", slug)
    design_footer(doc, brand)
    floating_whatsapp(doc)
    for header in doc.xpath('//header[contains(@class,"main-header") or contains(@class,"workwise-header")]'):
        classes = header.get("class").split()
        header.set("class", " ".join(c for c in classes if c not in ("common-header-transparent","home-header")))
        header.classes.add("workspace-header")
        if brand == "ceosuite":
            public_ceo_menu(header, doc.get("data-site-root"))
    if brand == "ceosuite" and slug == "contact-us":
        for form in doc.xpath('//main//form[@data-template="contact"]'):
            form.set("id", "enquiry")
    if brand == "workwise":
        for link in doc.xpath('//footer//a[normalize-space(.)="CEO Suite Website"]'):
            link.set("href", doc.get("data-site-root")+"../ceosuite/")
    for image in doc.xpath('//img[@data-lazy-src]'):
        image.set("src", image.attrib.pop("data-lazy-src"))
        if "data-lazy-srcset" in image.attrib:
            image.set("srcset", image.attrib.pop("data-lazy-srcset"))
        image.set("loading", "lazy")
    for anchor in doc.xpath('//header//*[contains(concat(" ",@class," ")," logo ")]/a'):
        anchor.set("aria-label", ("CEO SUITE" if brand == "ceosuite" else "Work Wise") + " home")
    for anchor in doc.xpath('//a[starts-with(@href,"tel:")]'):
        number = unquote(anchor.get("href")[4:]).strip("\u202c\u202d ")
        if re.fullmatch(r"\+852[ ()\d-]+ / [\d ]+",number) and not len(anchor):
            first, second = number.split(" / ")
            other = etree.Element("a",href="tel:+852"+re.sub(r"\D","",second))
            other.text, other.tail = second, anchor.tail
            anchor.addnext(other)
            anchor.text, anchor.tail, number = first, " / ", first
        if re.fullmatch(r"\+?[ ()\d.-]+",number):
            anchor.set("href", "tel:"+re.sub(r"[^\d+]","",number))
    main = doc.find(".//main")
    if main is None:
        return
    banner = block(main, "ceo-text-and-image-banner")
    if banner is not None:
        background = banner.xpath('.//*[@style and contains(@style,"background-image")]/@style')
        photo = re.search(r"""url\(['"]?([^'")]+)""", background[0]) if background else None
        title = " ".join(banner.text_content().split())
        if photo and title and not banner.xpath(".//a | .//button"):
            spread = etree.Element("section", {"class":"concept-contact-banner brand-spread"})
            etree.SubElement(spread, "img", src=photo[1], alt="")
            etree.SubElement(etree.SubElement(spread, "div"), "h1").text = title
            banner.getparent().replace(banner, spread)
    # Some CMS excerpts display their escaped paragraph and emphasis tags as copy.
    for node in main.xpath('.//*[not(*) and contains(text(),"<p>")]'):
        if node.tag not in ("p","div","span","blockquote"):
            continue
        body = re.sub(r"</p>\s*<p>", "\n\n", node.text.strip())
        node.text = re.sub(r"</?(?:p|strong|em|b|i)>", "", body)
    tabs = block(main, "ceo-office-banner-with-tabs")
    if tabs is not None and not doc.xpath('//*[@id="services"]'):
        tabs.set("id", "services")
    if slug.startswith(("blog/", "news/")):
        for link in main.xpath('.//*[@onclick="copyLink()"]'):
            link.tag = "button"
            link.attrib.pop("onclick")
            link.attrib.pop("href", None)
            link.set("type", "button")
            link.set("aria-label", "Copy page link")
            link.set("data-copy-page", "")
        for script in main.xpath('.//script[contains(.,"function copyLink(")]'):
            script.getparent().remove(script)
        for link in main.xpath('.//a[contains(@onclick,"window.history.back")]'):
            link.attrib.pop("onclick")
            link.set("data-article-back", "")
            listing = "blogs" if brand == "workwise" else slug.split("/")[0]
            link.set("href", doc.get("data-site-root")+listing+".html")
        for table in main.xpath(".//table"):
            wrapper = etree.Element("div", {"class":"concept-table", "role":"region", "tabindex":"0",
                                           "aria-label":"Article table"})
            table.addprevious(wrapper)
            wrapper.append(table)
    if block(main, "ceo-banner-video" if brand == "ceosuite" else "ceo-landing-banner") is not None:
        home(main, brand)
    if slug.startswith("location/"):
        location_nav(main, brand)
        if brand == "ceosuite":
            overview = block(main, "ceo-location-detail")
            if overview is not None:
                photos = overview.xpath('.//img[contains(@src,"/uploads/")]/@src')
                if photos:
                    banner = html.fragment_fromstring('<section class="concept-contact-banner"><img alt=""><div><p class="concept-kicker">CEO SUITE locations</p><h1></h1></div></section>')
                    banner[0].set("src",photos[0])
                    banner[1][1].text = doc.findtext(".//title").split("|")[0].strip()
                    for h in overview.xpath(".//h1"):
                        h.tag = "h2"
                    main.insert(0,banner)
                    nav = block(main, "concept-section-nav")
                    if nav is not None:
                        banner.addnext(nav)
    if slug == "office-services":
        solution_index(main)
    if brand == "ceosuite":
        if slug.startswith("location/"):
            building_contacts(main, slug)
        if slug == "blog":
            archive = etree.Element("a", {"class":"official-archive", "href":"https://www.ceosuite.com/blog/"})
            archive.text = "Browse the full CEO SUITE blog archive"
            main.xpath("(.//h1)[1]")[0].getparent().addnext(archive)
        if block(main, "ceo-premium-workspace") is not None and block(main, "concept-hero") is not None:
            restore_company_content(main)
        virtual_tours(main, slug)
    if brand == "workwise":
        directory_rows(main)
        if slug in ("private-offices", "space/for-teams-who-need-focus-and-privacy"):
            for image in main.xpath('.//*[contains(@class,"workwise-space-detail-banner-slider")]//img[not(@src) or @src=""]'):
                image.set("src", doc.get("data-site-root") + "img/uploads/sites/2/2026/06/Private-Office-1024x576.jpeg")
        for index, question in enumerate(main.xpath('.//*[contains(concat(" ",@class," ")," faq-question ")]')):
            answer = question.xpath('../*[contains(@class,"faq-answer")]')[0]
            answer.set("id", "wise-faq-answer-"+str(index))
            question.tag = "button"
            question.set("type", "button")
            question.set("aria-controls", answer.get("id"))
            question.set("aria-expanded", str("active" in question.getparent().get("class","").split()).lower())
            title = " ".join(question.text_content().split())
            for child in list(question):
                question.remove(child)
            question.text = title
        if slug.startswith("location/"):
            location = {"location/nan-fung-tower":"Nan Fung Tower","location/work-wise-hong-kong-2":"Chinachem Tower"}.get(slug)
            if location:
                for link in main.xpath('.//a[@href="../book-a-tour.html"]'):
                    link.set("href","../book-a-tour.html?location="+location.replace(" ","%20"))
        if slug == "virtual-office":
            for link in main.xpath('.//a[contains(@href,"booking_space=virtual-office") or @href="book-a-tour.html" and contains(.,"Book Now")]'):
                link.set("href","get-in-touch.html?space=virtual-office")
        if slug.startswith(("product/","product-category/")):
            workwise_shop(main, slug, doc.get("data-site-root"))
        if slug in ("get-in-touch", "book-a-tour"):
            for form in main.xpath('.//form[@data-contact-form]'):
                link = etree.SubElement(form,"a",{"class":"workwise-source-link",
                    "href":"https://prelive.ceosuite.com/workwise/en-hk/"+slug+"/"})
                link.text = "Use the original Work Wise online form"
    if brand == "workwise" and slug == "get-in-touch":
        main.insert(0, html.fragment_fromstring('''<section class="concept-contact-banner">
          <img src="img/uploads/sites/2/2026/06/1-2-scaled.webp" alt="">
          <div><p class="concept-kicker">Work Wise · Hong Kong</p><h1>Get in touch</h1></div></section>'''))
