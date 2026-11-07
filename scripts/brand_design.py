"""Apply the two supplied concept boards to the localized, editable pages."""
from html import escape
from pathlib import PurePosixPath
from urllib.parse import unquote
import re
from lxml import etree, html


def block(main, name):
    return next((node for node in main if name in node.get("class", "").split()), None)


def home(main, brand):
    ceo = brand == "ceosuite"
    original = block(main, "ceo-banner-video" if ceo else "ceo-landing-banner")
    if original is None:
        return
    if ceo:
        photos = [(img.get("src"), PurePosixPath(img.get("src")).stem.split("-", 1)[-1]
                   .replace("-scaled", "").replace("-", " "))
                  for img in original.xpath('.//img[contains(@src,"/uploads/")]')]
        photos.sort(key=lambda item: "10-Centennial" not in item[0])
        title = original.xpath("string(.//h1)").strip()
        description = "Serviced Offices, Virtual Offices &amp; Workspace Solutions Across Asia"
        actions = '<a href="locations.html">Find a workspace</a><a href="office-services.html">Our solutions</a>'
        eyebrow = "CEO SUITE · Asia Pacific"
    else:
        photos = [("img/uploads/sites/2/2026/06/1-2-scaled.png", "Coworking · Hong Kong"),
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
    photo_strip = hero.find('.//*[@class="concept-photos"]')
    for index, (src, caption) in enumerate(photos):
        img = etree.SubElement(photo_strip, "img", src=src, alt=caption)
        if index:
            img.set("hidden", "")
            img.set("loading", "lazy")
        else:
            img.set("fetchpriority", "high")
            hero.find('.//*[@aria-live="polite"]').text = caption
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


def apply_design(doc, brand, slug, stylesheet):
    etree.SubElement(doc.find("head"), "link", rel="stylesheet", href=stylesheet)
    doc.set("data-page", slug)
    for header in doc.xpath('//header[contains(@class,"main-header") or contains(@class,"workwise-header")]'):
        classes = header.get("class").split()
        header.set("class", " ".join(c for c in classes if c not in ("common-header-transparent","home-header")))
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
    if brand == "workwise":
        directory_rows(main)
    if brand == "workwise" and slug == "get-in-touch":
        main.insert(0, html.fragment_fromstring('''<section class="concept-contact-banner">
          <img src="img/uploads/sites/2/2026/06/1-2-scaled.png" alt="">
          <div><p class="concept-kicker">Work Wise · Hong Kong</p><h1>Get in touch</h1></div></section>'''))
