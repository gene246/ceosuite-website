"""Import the recovered English themes into the editable static sites (Python 3 + lxml)."""
import html as entities
import json
import posixpath
import re
import shutil
from pathlib import Path
from urllib.parse import parse_qs, unquote, urljoin, urlsplit

from lxml import etree, html
from copy import deepcopy
from brand_design import apply_design, comparison_page, title_case_labels

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "mirror"
BACKUP = ROOT / "docs/reports/rebuild/original-pages"
HOST = "prelive.ceosuite.com"
BRANDS = {"ceosuite": "en-sg", "workwise": "workwise/en-hk"}
ALIASES = {
    "ceosuite": {"location-listing": "locations"},
    "workwise": {"location-work-wise": "locations", "space/coworking": "coworking",
                 "space/private-offices": "private-offices", "space/presence-without-the-overhead": "virtual-office",
                 "space/spaces-for-collaboration-and-conversation": "meeting-room"},
}
FORM_PAGES = {"ceosuite": ["contact-us", "partner-page", "service-booking", "book-a-meeting-room"],
              "workwise": ["booking", "book-a-tour", "get-in-touch", "property-owner"]}
manifest = json.loads((ARCHIVE / "_manifest.json").read_text(encoding="utf8"))
mapping, urls, entries, catalog = {}, {}, {}, {brand: [] for brand in BRANDS}
assets = set()


def read(path):
    return path.read_text(encoding="utf8")


def write(name, content):
    target = ROOT / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf8")


def rel(target, output):
    return posixpath.relpath(target, posixpath.dirname(output))


def page_path(brand, sub):
    parent, filename = posixpath.split(sub)
    if set(parent.split("/")) & {"author", "t", "document.referrer"}:
        return None
    if filename.startswith("index--"):
        return f"{brand}/{parent}/{filename}"
    if filename != "index.html":
        return None
    if not parent:
        return f"{brand}/index.html"
    return f"{brand}/{ALIASES[brand].get(parent, parent)}.html"


for url, entry in manifest.items():
    source = entry["file"]
    urls[url.split("#")[0]] = source
    entries.setdefault(source, entry)
    for brand, locale in BRANDS.items():
        prefix = f"{HOST}/{locale}/"
        if source.startswith(prefix) and entry["kind"] == "page":
            target = page_path(brand, source[len(prefix):])
            if target:
                mapping[source] = target
    if entry["kind"] == "asset":
        mapping[source] = f"shared/site-assets/{source}"

for alias, locale in [("", "en-sg"), ("workwise", "workwise/en-hk")]:
    for ending in ["", "/"]:
        urls[f"https://{HOST}/{alias}{ending}"] = f"{HOST}/{locale}/index.html"


def link(value, source, output):
    if not value or value.startswith(("#", "data:", "tel:", "mailto:", "javascript:", "blob:")):
        return value
    try:
        u = urlsplit(value)
    except ValueError:
        return value
    if u.netloc or value.startswith("/"):
        absolute = urljoin("https://" + source, value).split("#")[0]
        old = urls.get(absolute) or urls.get(absolute.split("?")[0])
        if not old and absolute.split("?")[0].endswith("/"):
            old = urls.get(absolute.split("?")[0][:-1])
        if value.startswith("/mirror/"):
            old = unquote(u.path[8:])
    else:
        old = posixpath.normpath(posixpath.join(posixpath.dirname(source), unquote(u.path))) if u.path else source
    if old not in mapping:
        if old and old.rstrip("/") + "/index.html" in mapping:
            old = old.rstrip("/") + "/index.html"
        else:
            return value if u.netloc or u.scheme else urljoin("https://" + source, value)
    target = mapping[old]
    if entries[old]["kind"] == "asset":
        assets.add(old)
    return rel(target, output) + ("?" + u.query if u.query else "") + ("#" + u.fragment if u.fragment else "")


def css_urls(text, source, output):
    return re.sub(r"""url\(\s*(["']?)([^"'()\s]+)\1\s*\)""",
                  lambda m: "url(" + m[1] + link(m[2], source, output) + m[1] + ")", text)


def serialized(node):
    return html.tostring(node, encoding="unicode", method="html", with_tail=False)


def local_page_alias(href, output):
    """Resolve unprefixed English links and recovered production-host paths."""
    u = urlsplit(href)
    if u.hostname != HOST:
        return href
    path = u.path.removesuffix("index.html").strip("/")
    production = path == "www.ceosuite.com" or path.startswith("www.ceosuite.com/")
    if production:
        path = path.removeprefix("www.ceosuite.com").strip("/")
    brand = "workwise" if path.startswith("workwise/") else "ceosuite"
    slug = path.removeprefix("workwise/").strip("/")
    if production:
        slug = {"virtual-office": "virtual-offices", "locations": "location-listing"}.get(slug, slug)
    source = posixpath.join(HOST, BRANDS[brand], slug, "index.html")
    if source in mapping:
        return u._replace(scheme="", netloc="", path=rel(mapping[source], output)).geturl()
    if production:
        return u._replace(scheme="https", netloc="www.ceosuite.com", path="/"+path+"/").geturl()
    return href


def localize(node, source, output):
    for el in node.iter():
        if not isinstance(el.tag, str):
            continue
        for attr, value in list(el.attrib.items()):
            if attr in ("src", "href", "poster", "action", "data-src", "data-bg", "data-background",
                        "data-lazy-src", "data-large_image", "data-thumb", "data-rocket-src", "data-default-src",
                        "data-product-image", "data-product-permalink", "data-lang-switch-base") or (
                        attr == "data-image" and "/" in value):
                el.set(attr, link(value, source, output))
            elif attr in ("srcset", "imagesrcset", "data-srcset", "data-lazy-srcset", "data-thumb-srcset") and not value.startswith("data:"):
                parts = [p.strip().split(maxsplit=1) for p in value.split(",") if p.strip()]
                el.set(attr, ", ".join(" ".join([link(p[0], source, output)] + p[1:]) for p in parts))
            elif attr == "style":
                el.set(attr, css_urls(value, source, output))
            elif attr == "data-answer" and "<" in value:
                fragment = html.fragment_fromstring(value, create_parent="div")
                localize(fragment, source, output)
                el.set(attr, entities.escape(fragment.text or "") + "".join(serialized(ch) for ch in fragment))
        if el.tag == "style" and el.text:
            el.text = css_urls(el.text, source, output)
        if el.tag == "a" and el.get("href","").startswith("https://"+HOST+"/"):
            target = local_page_alias(el.get("href"), output)
            if target != el.get("href"):
                el.set("href", target)
                if "class" in el.attrib:
                    el.set("class", re.sub(r"[ \t]+(?=\r?\n)", "", el.get("class")))


def fragment(markup):
    return html.fragment_fromstring(markup)


def prepare_forms():
    for brand, names in FORM_PAGES.items():
        for name in names:
            dest = ROOT / brand / "partials" / (name + ".html")
            if dest.exists():
                continue
            doc = html.fromstring(read(ROOT / brand / (name + ".html")))
            form = doc.xpath("//form[@data-contact-form]")[0]
            write(dest, serialized(form))


def enquiry(brand, name):
    return fragment(read(ROOT / brand / "partials" / (name + ".html")))


def contact_ui(doc, brand, slug):
    main = doc.find(".//main")
    if main is None:
        return
    for wrap in doc.xpath('//*[starts-with(@id,"gform_wrapper_")]'):
        number = wrap.get("id").split("_")[-1]
        if brand == "ceosuite" and number == "4":
            replacement = fragment('<a class="enquiry-action" href="#" data-contact="email" data-template="newsletter">Subscribe by email</a>')
        elif brand == "ceosuite" and number == "5":
            replacement = fragment('<a class="enquiry-action" href="#" data-contact="email" data-template="career">Apply by email</a>')
            replacement.set("data-var-job", (doc.findtext(".//title") or "").split("|")[0].strip())
        else:
            form_name = ({"1": "contact-us", "2": "contact-us", "3": "partner-page", "9": "book-a-meeting-room"}
                         if brand == "ceosuite" else {"3": "book-a-tour", "4": "get-in-touch"}).get(number)
            replacement = enquiry(brand, form_name or FORM_PAGES[brand][0])
            if brand == "ceosuite" and number == "2":
                replacement = enquiry(brand, "book-a-meeting-room")
                replacement.set("data-template", "tourRequest")
                for el in replacement.xpath('.//*[@name="people"]'):
                    el.getparent().drop_tree()
                for el in replacement.xpath('.//*[@name="message"]'):
                    el.set("name", "remark")
        wrap.getparent().replace(wrap, replacement)
    if slug in FORM_PAGES[brand] and not main.xpath(f'.//form[@data-template="{enquiry(brand, slug).get("data-template")}"]'):
        form = enquiry(brand, slug)
        form.set("id", "enquiry")
        section = etree.Element("section", {"class": "booking-enquiry"})
        heading = etree.SubElement(section, "h2")
        heading.text = "Booking enquiry" if slug != "property-owner" else "Partnership enquiry"
        section.append(form)
        if brand == "workwise" and slug == "booking":
            # Preserve the choice cards, progress navigation and summary. The final
            # step hands the enquiry to the established contact flow.
            for number in (2, 3):
                step = doc.get_element_by_id(f"booking-step{number}")
                for child in list(step):
                    step.remove(child)
                step.text = ""
                if number == 2:
                    dates = fragment('<div class="form-card"><h2>Preferred date and time</h2><div class="form-grid"></div></div>')
                    for name in ("duration","date","time"):
                        label = deepcopy(form.xpath(f'.//*[@name="{name}"]')[0].getparent())
                        dates[1].append(label)
                    dates[1].append(fragment('<label class="field"><span>End time</span><input type="time" name="endTime" min="07:00" max="23:00" step="3600"></label>'))
                    dates[1].xpath('.//*[@name="time"]')[0].set("step","3600")
                    dates.append(fragment('<div data-extra-dates></div>'))
                    dates.append(fragment('<button type="button" class="enquiry-action" data-add-date>Add another date</button>'))
                    step.append(dates)
                else:
                    step.append(form)
                buttons = fragment('<div class="form-actions"><button type="button" class="enquiry-action" data-wizard-back>Back</button></div>')
                if number == 2:
                    etree.SubElement(buttons, "button", {"type":"button","class":"enquiry-action","data-wizard-next":""}).text = "Continue"
                step.append(buttons)
            for text in doc.xpath('//button[@data-step="3"]//text()[contains(.,"Checkout")]'):
                parent = text.getparent()
                if text.is_tail: parent.tail = str(text).replace("Checkout","Enquiry")
                else: parent.text = str(text).replace("Checkout","Enquiry")
            total = doc.xpath('//*[@id="sumTotal"]')
            if total:
                total[0].getprevious().text = "Estimated total"
                total[0].set("id", "booking-estimate")
                total[0].text = "—"
                total[0].getparent().addnext(fragment('<p class="workwise-booking-handoff">For live availability and checkout, <a href="https://prelive.ceosuite.com/workwise/en-hk/booking/" data-hosted-booking>open the original Work Wise booking page</a>. Choose your dates there.</p>'))
            table = doc.get_element_by_id("sumDur").getparent().getparent()
            row = etree.SubElement(table, "tr")
            etree.SubElement(row, "td").text = "Time"
            etree.SubElement(row, "td", id="sumTime", attrib={"class":"text-right"}).text = "Not selected"
            for key in ("dates","timeRange","estimate"):
                etree.SubElement(form, "input", type="hidden", name=key)
        else:
            main.append(section)
    for a in doc.xpath('//a[contains(@href,"wa.me/") or contains(@href,"api.whatsapp.com/")]'):
        a.attrib.update({"data-contact": "whatsapp", "data-template": "general", "data-source-contact": ""})


def all_offices(doc, source):
    grid = doc.xpath('//*[contains(@class,"js-location-results")]')[0]
    for child in list(grid):
        grid.remove(child)
    ids = set()
    for path in mapping:
        if posixpath.dirname(path) != posixpath.dirname(source) or "/index--" not in path:
            continue
        city = html.fromstring(read(ARCHIVE / path))
        for card in city.xpath('//*[contains(@class,"js-location-results")]/*[.//input[@data-product-id]]'):
            product = card.xpath('.//input/@data-product-id')[0]
            if product not in ids:
                grid.append(card)
                ids.add(product)
    doc.xpath('//*[contains(@class,"js-hero-title")]')[0].text = "Explore our office locations"
    doc.xpath('//*[contains(@class,"js-hero-subtitle")]')[0].text = "CEO SUITE"
    contact = doc.xpath('//*[contains(@class,"js-hero-contact")]')[0]
    contact.text = "Contact us"
    contact.set("href", "../contact-us/index.html")
    for child in list(contact):
        contact.remove(child)


def page(source, output):
    brand = output.split("/")[0]
    slug = output[len(brand)+1:-5]
    original = read(ARCHIVE / source)
    # libxml auto-closes HTML headings before paragraphs. The deployed templates
    # put styled paragraphs inside headings, which browsers preserve.
    protected = re.sub(r"<(/?)h([1-6])(?=[\s>])", r"<\1restored-h\2", original, flags=re.I)
    doc = html.document_fromstring(protected, parser=html.HTMLParser(remove_comments=True))
    for element in doc.xpath('//*[starts-with(name(),"restored-h")]'):
        element.tag = element.tag.removeprefix("restored-")
    doc.set("data-site", brand)
    doc.set("data-site-root", rel(brand, output) + "/")
    if output == "ceosuite/locations.html":
        all_offices(doc, source)
    for el in doc.xpath('//meta[@data-local-reference]|//meta[@http-equiv="Content-Security-Policy"]|//link[@rel="alternate" or @rel="shortlink" or @rel="dns-prefetch"]'):
        el.drop_tree()
    retained_scripts = set()
    for el in doc.xpath("//script"):
        src, code, key = el.get("src", ""), el.text or "", el.get("id", "")
        if src:
            keep = any(s in src for s in ("/jquery/", "/themes/", "lazyload.min.js", "swiper", "gsap"))
            if not keep or src in retained_scripts or "embed.js" in src or "ceo-location-list-filter.js" in src:
                el.drop_tree()
            else:
                retained_scripts.add(src)
        elif (re.search(r'gform|googletagmanager|gtag\(|fbq\(|woocommerce_price_slider|wp\.i18n', code, re.I)
              or re.match(r'wpml-|wc-|wcml-|woocommerce|rocket-|cart-widget|jquery-ui|gform', key)
              or el.get("type") == "speculationrules"):
            el.drop_tree()
        elif code and "nonce" in code.lower():
            el.text = re.sub(r'("(?i:[\w-]*nonce)"\s*:\s*")[^"]*(")', r'\1\2', code)
    for frame in doc.xpath('//iframe[contains(@src,"googletagmanager") or contains(@name,"gform_ajax")]'):
        frame.drop_tree()
    localize(doc, source, output)
    for meta in doc.xpath('//meta[@property="og:image" or @property="og:image:secure_url" or @name="twitter:image" or @name="msapplication-TileImage"]'):
        meta.set("content",link(meta.get("content",""),source,output))
    contact_ui(doc, brand, slug)
    if brand == "ceosuite" and slug in ("book-a-meeting-room", "service-booking"):
        for card in doc.xpath('//*[@data-location-id]'):
            for anchor in card.xpath('.//a[contains(@href,"booking-detail")]'):
                anchor.set("data-enquire-room", card.get("data-location-id"))
                anchor.set("href", "#enquiry")
    head, body = doc.find("head"), doc.find("body")
    etree.SubElement(head, "meta", {"http-equiv": "Content-Security-Policy", "content": "connect-src 'self'; form-action 'self'"})
    etree.SubElement(head, "link", rel="stylesheet", href=rel("shared/css/brand-forms.css", output))
    apply_design(doc, brand, slug, rel("shared/css/brand-design.css", output))
    if slug == "compare-plans":
        comparison_page(doc)
    title_case_labels(doc)
    # Some recovered English articles served Malaysian chrome at Singapore URLs.
    # Keep their ordinary navigation on the rebuilt site and preserve locale choices.
    locale = doc.get("lang", "").lower()
    if brand == "ceosuite" and locale.startswith("en-") and locale != BRANDS[brand]:
        prefix = "https://"+HOST+"/"+locale+"/"
        for a in doc.xpath('//header//a[@href] | //footer//a[@href]'):
            href = a.get("href")
            if href.startswith(prefix) and not a.xpath('ancestor-or-self::*[contains(@class,"language") or @data-lang-switch-base]'):
                target = local_page_alias(href.replace(prefix, "https://"+HOST+"/", 1), output)
                if not urlsplit(target).netloc:
                    a.set("href", target)
    if not doc.xpath('//*[@id="main"]') and doc.find(".//main") is not None:
        doc.find(".//main").set("id","main")
    brand_scripts = ["data/site.js", "data/locations.js", "data/contact-templates.js", "js/components.js"]
    if brand == "workwise":
        brand_scripts.append("data/spaces.js")
    brand_scripts += ["js/pages/forms.js", "data/page-index.js"]
    if slug in ("blog", "news", "blogs"):
        brand_scripts.append("data/" + ("blogs" if brand=="workwise" else slug) + ".js")
    for filename in ["shared/js/env.generated.js"] + [brand+"/"+f for f in brand_scripts] + ["shared/js/contact.js", "shared/js/brand-pages.js", "shared/js/navigation.js"]:
        etree.SubElement(body, "script", src=rel(filename, output))
    title = (doc.findtext(".//title") or slug).split("|")[0].strip()
    city = parse_qs(urlsplit(entries[source]["finalUrl"]).query).get("ceo_loc", [""])[0]
    row = {"path": output.split("/",1)[1], "title": title, "city": city}
    if slug.startswith("blog/"):
        row["categories"] = sorted(categories.get(re.sub(r"(?:-2)+$", "", slug.split("/")[-1]), set()))
    catalog[brand].append(row)
    out = ROOT/output
    if out.exists() and not (BACKUP/output).exists() and 'data-site-root=' not in read(out):
        (BACKUP/output).parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(out, BACKUP/output)
    markup = serialized(doc)
    if slug == "compare-plans":
        markup = re.sub(r"[ \t]+(?=[\r\n])", "", markup)
    write(output, "<!doctype html>\n" + markup + "\n")


def copy_assets():
    # Dynamic theme components also construct icon/font URLs in their bundles.
    assets.update(f for f,e in entries.items() if e["kind"]=="asset" and f.startswith(HOST+"/") and "/themes/" in f)
    done = set()
    while assets - done:
        for source in sorted(assets - done):
            done.add(source)
            dest = ROOT/mapping[source]
            dest.parent.mkdir(parents=True, exist_ok=True)
            src = ARCHIVE/source
            if src.suffix.lower() == ".css":
                write(dest, css_urls(read(src), source, mapping[source]))
            elif src.suffix.lower() == ".js":
                write(dest, read(src).replace("/mirror/", "/shared/site-assets/"))
            elif not dest.exists() or dest.stat().st_size != src.stat().st_size:
                shutil.copy2(src, dest)
    return len(done)


if __name__ == "__main__":
    categories = {}
    for file in (ARCHIVE/"www.ceosuite.com/category").rglob("index.html"):
        category = file.relative_to(ARCHIVE/"www.ceosuite.com/category").parts[0]
        for href in html.fromstring(read(file)).xpath('//a[@href]/@href'):
            target = posixpath.normpath(posixpath.join(file.parent.as_posix(), href)).split("/")
            if target[-1] == "index.html" and len(target) > 2 and target[-3] == "www.ceosuite.com":
                categories.setdefault(target[-2],set()).add(category)
    prepare_forms()
    for source, output in mapping.items():
        if entries[source]["kind"] == "page":
            page(source, output)
            if output == "ceosuite/office-services.html":
                page(source, "ceosuite/compare-plans.html")
    for brand, rows in catalog.items():
        write(f"{brand}/data/page-index.js", "window.BRAND_PAGES = " + json.dumps(rows, ensure_ascii=False, indent=2) + ";\n")
        for name in ("post","blog-post","location","career"):
            file = ROOT / brand / (name+".html")
            if file.exists() and "shared/js/brand-pages.js" not in read(file):
                backup = BACKUP/brand/file.name
                backup.parent.mkdir(parents=True,exist_ok=True)
                if not backup.exists(): shutil.copy2(file,backup)
                write(file,read(file).replace("</head>", '<script defer src="data/page-index.js"></script>\n<script defer src="../shared/js/brand-pages.js"></script>\n</head>'))
    print("Imported", {brand: len(rows) for brand, rows in catalog.items()}, "and", copy_assets(), "theme assets.")
