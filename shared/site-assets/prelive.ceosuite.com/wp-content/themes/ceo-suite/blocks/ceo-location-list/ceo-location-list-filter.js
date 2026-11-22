(() => {
  function i18nFmt(fmt, ...args) {
    let s = String(fmt ?? "");
    s = s.replace(/%(\d+)\$d/g, (_, n) => String(args[parseInt(n, 10) - 1] ?? ""));
    s = s.replace(/%(\d+)\$s/g, (_, n) => String(args[parseInt(n, 10) - 1] ?? ""));
    let i = 0;
    s = s.replace(/%d/g, () => String(args[i++] ?? ""));
    s = s.replace(/%s/g, () => String(args[i++] ?? ""));
    return s;
  }
  window.ceoSuiteI18nFormat = i18nFmt;

  function qs(root, sel) {
    return root ? root.querySelector(sel) : null;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function decodeHtmlEntities(str) {
    const el = document.createElement("textarea");
    el.innerHTML = String(str ?? "");
    return el.value;
  }

  function decodeUrlParam(raw) {
    if (raw == null) return "";
    try {
      return decodeURIComponent(String(raw).trim());
    } catch (e) {
      return String(raw).trim();
    }
  }

  /** Readable URL: taxonomy slug → ID (also accepts numeric string for backwards compatibility). */
  function termIdFromUrlParam(raw, slugMap) {
    const s = decodeUrlParam(raw);
    if (!s) return 0;
    if (/^\d+$/.test(s)) return parseInt(s, 10) || 0;
    const map = slugMap && typeof slugMap === "object" ? slugMap : {};
    const lowerHyphen = s.toLowerCase().replace(/\s+/g, "-").replace(/_/g, "-");
    const variants = Array.from(new Set([
      s,
      s.toLowerCase(),
      lowerHyphen,
    ]));
    for (const key of variants) {
      const v = map[key];
      if (v != null && v !== "") return parseInt(String(v), 10) || 0;
    }
    const hitSlug = Object.keys(map).find(
      (k) =>
        String(k).toLowerCase().replace(/\s+/g, "-").replace(/_/g, "-") === lowerHyphen,
    );
    if (hitSlug != null && map[hitSlug] != null && map[hitSlug] !== "") {
      return parseInt(String(map[hitSlug]), 10) || 0;
    }
    return 0;
  }

  /** ID → taxonomy slug for shareable URLs. */
  function slugFromTermId(id, slugMap) {
    if (!id || !slugMap || typeof slugMap !== "object") return "";
    const want = parseInt(String(id), 10);
    const hit = Object.keys(slugMap).find((slug) => parseInt(String(slugMap[slug]), 10) === want);
    return hit || "";
  }

  function firstSearchParam(params, keys) {
    for (let i = 0; i < keys.length; i++) {
      const v = params.get(keys[i]);
      if (v != null && String(v).trim() !== "") return v;
    }
    return null;
  }


  function normalizeSlug(raw) {
    return decodeUrlParam(raw).toLowerCase().replace(/\s+/g, "-").replace(/_/g, "-");
  }

  /**
   * Resolve a URL param against the <li> list the server actually rendered.
   *
   * The rendered options are the authority for the current language. The slug
   * map can hold a term from another language or a stale duplicate slug, and an
   * ID that is not in the list can never be shown as selected — which is what
   * happens after a language switch, because WPML carries the previous
   * language's ?ceo_loc= slug over to the new URL.
   */
  function termIdFromDropdown(dropdownEl, raw) {
    if (!dropdownEl) return 0;
    const s = normalizeSlug(raw);
    if (!s) return 0;
    if (/^\d+$/.test(s)) {
      return dropdownEl.querySelector(`li[data-value="${s}"]`) ? parseInt(s, 10) || 0 : 0;
    }
    const li = Array.from(dropdownEl.querySelectorAll("li[data-slug]")).find(
      (el) => normalizeSlug(el.getAttribute("data-slug")) === s,
    );
    return li ? parseInt(li.getAttribute("data-value") || "0", 10) || 0 : 0;
  }

  /** True when the term ID exists among the rendered options. */
  function isRenderedTerm(dropdownEl, id) {
    return !!(id && dropdownEl && dropdownEl.querySelector(`li[data-value="${id}"]`));
  }

  /**
   * Pick the term ID to treat as selected.
   *
   * Slugs are not unique on this site (WPML translations plus stale terms from an
   * older taxonomy tree), so the server-side pick — already rendered into the
   * hidden input and used for the SSR listing — wins whenever it is one of the
   * rendered options for the slug in the URL. Only when it disagrees with the URL
   * do we fall back to the DOM, then to the slug map, then to the input.
   */
  function resolveSelectedTermId(dropdownEl, rawParam, slugMap, idFromInput) {
    const hasParam = rawParam != null && String(rawParam).trim() !== "";
    if (!hasParam) return idFromInput;

    const wanted = normalizeSlug(rawParam);
    if (isRenderedTerm(dropdownEl, idFromInput)) {
      const li = dropdownEl.querySelector(`li[data-value="${idFromInput}"]`);
      const sameSlug = li && normalizeSlug(li.getAttribute("data-slug")) === wanted;
      const sameId = String(idFromInput) === wanted;
      if (sameSlug || sameId) return idFromInput;
    }

    const fromDom = termIdFromDropdown(dropdownEl, rawParam);
    if (fromDom) return fromDom;

    const fromMap = termIdFromUrlParam(rawParam, slugMap);
    if (isRenderedTerm(dropdownEl, fromMap)) return fromMap;

    return idFromInput;
  }

  /**
   * Get the slug for a term ID from the slug map.
   * Falls back to reading data-slug from the active <li> in a dropdown container.
   * This handles the case where the slug map doesn't contain the default
   * PHP-rendered term ID (e.g. a WPML-translated term whose ID differs from
   * what the JS slug map was built with).
   */
  function resolveSlugForUrl(termId, slugMap, dropdownEl) {
    // 1. Try slug map first (fast path).
    const fromMap = slugFromTermId(termId, slugMap);
    if (fromMap) return fromMap;

    // 2. Fallback: read data-slug from the active <li> in the dropdown.
    if (dropdownEl) {
      // Match by data-value first (exact match).
      const liById = dropdownEl.querySelector(`li[data-value="${termId}"]`);
      if (liById) {
        const s = liById.getAttribute("data-slug");
        if (s) return s;
      }
      // Match by active class as last resort.
      const liActive = dropdownEl.querySelector("li.active");
      if (liActive) {
        const s = liActive.getAttribute("data-slug");
        if (s) return s;
      }
    }

    return ""; // Never return the raw numeric ID.
  }

  function syncBrowserUrl(state, settings, locDropdownEl, svcDropdownEl) {
    const locationSlugMap = settings.locationSlugMap || {};
    const serviceSlugMap = settings.serviceSlugMap || {};
    const listKey = settings.listPageParam || "list_page";
    const defaultPer = parseInt(String(settings.perPage || 4), 10) || 4;
    const locKey = settings.urlLocParam || "location";
    const svcKey = settings.urlSvcParam || "service";

    const url = new URL(window.location.href);
    url.searchParams.delete("paged");
    url.searchParams.delete(listKey);
    ["location", "service", "ceo_loc", "ceo_svc"].forEach((k) => url.searchParams.delete(k));

    const locSlug = resolveSlugForUrl(state.location, locationSlugMap, locDropdownEl);
    if (state.location && locSlug) url.searchParams.set(locKey, locSlug);
    else url.searchParams.delete(locKey); // ← never write a raw numeric ID

    const srvSlug = resolveSlugForUrl(state.service, serviceSlugMap, svcDropdownEl);
    if (state.service && srvSlug) url.searchParams.set(svcKey, srvSlug);
    else url.searchParams.delete(svcKey); // ← never write a raw numeric ID

    if ((state.paged || 1) > 1) url.searchParams.set(listKey, String(state.paged));
    else url.searchParams.delete(listKey);

    const perPage = parseInt(String(state.perPage || defaultPer), 10) || defaultPer;
    if (perPage !== defaultPer) url.searchParams.set("perPage", String(perPage));
    else url.searchParams.delete("perPage");

    window.history.replaceState({}, "", url.toString());
  }

  /**
   * Sync region / language switcher links with the current filter state.
   *
   * When a user has filtered by e.g. "shanghai" and then clicks a region in
   * the modal (e.g. Vietnam), the destination URL must carry ?ceo_loc=shanghai
   * so the new language page can look up the correct translated term.
   *
   * This is done purely in JS so it uses the slug that is already in the
   * browser URL (maintained by syncBrowserUrl), regardless of server-side
   * WPML URL translation quirks.
   *
   * Selectors targeted:
   *  - Region modal links:  header .fixed a[href*="location-listing"]
   *  - Language switcher:   header .language-button + div a  (desktop + mobile)
   */
  function syncRegionLinks(state, settings) {
    const locKey = settings.urlLocParam || "ceo_loc";
    const svcKey = settings.urlSvcParam || "ceo_svc";
    const locationSlugMap = settings.locationSlugMap || {};
    const serviceSlugMap = settings.serviceSlugMap || {};

    // Read current slug from browser URL (set by syncBrowserUrl).
    const browserParams = new URLSearchParams(window.location.search);
    const currentLocSlug = browserParams.get(locKey) || browserParams.get("ceo_loc") || browserParams.get("location") || "";
    const currentSvcSlug = browserParams.get(svcKey) || browserParams.get("ceo_svc") || browserParams.get("service") || "";

    // Resolve numeric IDs to slugs (safety guard — syncBrowserUrl should never write IDs).
    const resolvedLocSlug = /^\d+$/.test(currentLocSlug)
      ? slugFromTermId(parseInt(currentLocSlug, 10), locationSlugMap) || ""
      : currentLocSlug;
    const resolvedSvcSlug = /^\d+$/.test(currentSvcSlug)
      ? slugFromTermId(parseInt(currentSvcSlug, 10), serviceSlugMap) || ""
      : currentSvcSlug;

    // IMPORTANT: scope to the region modal ONLY — do NOT touch nav menu links.
    // Nav menu items like Beijing/Hong Kong have their own ?ceo_loc=beijing params
    // set by the admin and must not be overwritten by the current filter state.
    const regionModal = document.getElementById("region-modal");
    if (!regionModal) return;

    regionModal.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href.includes("location-listing")) return;

      try {
        const u = new URL(href, window.location.href);

        // Remove old filter params then re-apply current slug.
        ["location", "service", "ceo_loc", "ceo_svc"].forEach((k) => u.searchParams.delete(k));

        if (resolvedLocSlug) u.searchParams.set(locKey, resolvedLocSlug);
        if (resolvedSvcSlug) u.searchParams.set(svcKey, resolvedSvcSlug);

        a.setAttribute("href", u.toString());
      } catch (e) {
        // Malformed URL — skip silently.
      }
    });
  }

  function buildCard(product, idx, labels) {
    const image = product?.image || "";
    const title = product?.title || "";
    const address = product?.address || "";
    const phone = product?.phone || "";
    const permalink = product?.permalink || "#";
    // "View Office" follows the admin's External Link when set, else the detail page.
    const viewUrl = product?.view_url || permalink;
    const viewTarget = product?.view_target === "_blank" ? ' target="_blank" rel="noopener noreferrer"' : "";
    const viewOffice = labels?.viewOffice || "View Office";
    const compareLabel = labels?.compare || "Compare";

    const checkboxId = `compare-checkbox-${product?.id || idx}`;
    const tel = phone ? phone.replace(/[^\d+]/g, "") : "";

    return `
      <div class="flex 2xl:flex-row flex-col sm:items-stretch rounded-[10px] bg-white hover:shadow-[0_0_20px_0_rgba(0,0,0,0.10)] transition-all duration-300">
        <div class="4xl:pr-7 2xl:pr-5 sm:mb-0 mb-5">
          <div class="h-full bg-[linear-gradient(180deg,rgba(0,0,0,0)_59.4%,rgba(0,0,0,0.7)_89.5%)] rounded-[10px]">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}"
              class="h-full aspect-[271/236] object-cover w-full 4xl:max-w-[271px] 2xl:max-w-[195px] max-w-full rounded-[10px]
              5xl:min-w-[271px] 4xl:min-w-[230px] 2xl:min-w-[210px] mix-blend-multiply">
          </div>
        </div>
        <div class="py-3 w-full 2xl:pl-0 2xl:pr-5 lg:pr-2 lg:pl-2 px-5 5xl:max-w-[390px]">
          <h6 class="heading6 font-medium text-black leading-[normal] 4xl:mb-5 mb-3">${escapeHtml(title)}</h6>
          <div class="text-body-extra-small font-normal leading-[160%] text-grey flex items-start mb-[10px]">
            <img src="${escapeHtml((window?.ceoLocationListSettings?.themeUrl || "") + "/resources/images/icons/location-black.svg")}" class="mr-[10px] mt-1" />
            <span class="line-clamp-2">${escapeHtml(decodeHtmlEntities(address))}</span>
          </div>
          <div class="text-body-extra-small font-normal leading-[160%] text-grey flex items-start">
            <img src="${escapeHtml((window?.ceoLocationListSettings?.themeUrl || "") + "/resources/images/icons/phone-outline.svg")}" class="mr-[10px] mt-1" />
            ${phone ? `<a href="tel:${escapeHtml(tel)}">${escapeHtml(phone)}</a>` : ""}
          </div>
          <div class="4xl:mt-[20px] flex items-center flex-wrap">
            <a href="${escapeHtml(viewUrl)}"${viewTarget}
              class="mt-[10px] inline-block 3xl:mr-[30px] 4xl:mr-4 mr-2 text-body-extra-small font-medium leading-[normal] text-black
              border border-black rounded-[50px] 4xl:px-[30px] xl:px-4 px-3 xl:py-[13px] py-[10px] hover:bg-red hover:text-white hover:border-red">
              ${escapeHtml(viewOffice)}
            </a>
            <div class="mt-[10px] text-body-extra-small text-black font-medium leading-[normal] common-checkbox">
              <input
                type="checkbox"
                id="${escapeHtml(checkboxId)}"
                class="js-compare-checkbox"
                data-product-id="${escapeHtml(product?.id || "")}"
                data-product-title="${escapeHtml(title)}"
                data-product-image="${escapeHtml(image)}"
                data-product-permalink="${escapeHtml(permalink)}"
              >
              <label for="${escapeHtml(checkboxId)}">${escapeHtml(compareLabel)}</label>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function setActivePagination(paginationEl, currentPage) {
    if (!paginationEl) return;
    paginationEl.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
    const active = paginationEl.querySelector(`a[data-page="${currentPage}"]`);
    if (active) active.classList.add("active");
  }

  function buildPaginationHtml({ paged, pages, prevIcon, nextIcon, prevLabel, nextLabel }) {
    const safePages = Math.max(1, pages || 1);
    const safePaged = Math.min(Math.max(1, paged || 1), safePages);
    const altPrev = prevLabel || "";
    const altNext = nextLabel || "";

    let html = "";
    html += `<a href="#" data-page="${safePaged - 1}" class="js-page-prev" ${safePaged <= 1 ? 'aria-disabled="true"' : ""}>`;
    html += `<img src="${escapeHtml(prevIcon)}" alt="${escapeHtml(altPrev)}">`;
    html += `</a>`;

    for (let p = 1; p <= safePages; p++) {
      html += `<a href="#" data-page="${p}" class="${p === safePaged ? "active" : ""}">${p}</a>`;
    }

    html += `<a href="#" data-page="${safePaged + 1}" class="js-page-next" ${safePaged >= safePages ? 'aria-disabled="true"' : ""}>`;
    html += `<img src="${escapeHtml(nextIcon)}" alt="${escapeHtml(altNext)}">`;
    html += `</a>`;

    return html;
  }

  async function fetchListing({
    restUrl,
    nonce,
    location,
    service,
    paged,
    perPage,
    locationSlug,
    serviceSlug,
    mapAll,
  }) {
    const url = new URL(restUrl, window.location.origin);
    // WPML language code must stay intact (e.g. "en-cn", "zh-hk"). Truncating to
    // "en" makes the REST handler switch to the wrong language and return 0 results.
    const settingsLang = window.ceoLocationListSettings && window.ceoLocationListSettings.lang;
    const lang = String(settingsLang || document?.documentElement?.lang || "").trim().toLowerCase();
    if (lang) url.searchParams.set("lang", lang);
    if (location) url.searchParams.set("location", String(location));
    else if (locationSlug) url.searchParams.set("location_slug", String(locationSlug));
    if (service) url.searchParams.set("service", String(service));
    else if (serviceSlug) url.searchParams.set("service_slug", String(serviceSlug));
    if (mapAll) {
      url.searchParams.set("map_all", "1");
    } else {
      if (paged) url.searchParams.set("paged", String(paged));
      if (perPage) url.searchParams.set("perPage", String(perPage));
    }

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "X-WP-Nonce": nonce || "",
      },
      credentials: "same-origin",
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return await res.json();
  }



  document.addEventListener("DOMContentLoaded", async () => {
    const root = document.querySelector('[block-name="ceo-location-list"]');
    if (!root || !window.ceoLocationListSettings) return;

    // Inject themeUrl so we can keep existing icon paths.
    if (!window.ceoLocationListSettings.themeUrl) {
      // best-effort from current script tag
      const anyThemeAsset = document.querySelector('link[href*="/wp-content/themes/ceo-suite/"]');
      if (anyThemeAsset) {
        const href = anyThemeAsset.getAttribute("href") || "";
        const idx = href.indexOf("/wp-content/themes/ceo-suite/");
        if (idx >= 0) window.ceoLocationListSettings.themeUrl = href.substring(0, idx) + "/wp-content/themes/ceo-suite";
      }
    }

    const settings = window.ceoLocationListSettings;
    const i18n = settings.i18n || {};
    const params = new URLSearchParams(window.location.search);

    const locationInput = qs(root, '.custom-dropdown input[name="location"]');
    const serviceInput = qs(root, '.custom-dropdown input[name="service"]');
    const showingEl = qs(root, ".js-location-showing");
    const resultsEl = qs(root, ".js-location-results");
    const paginationEl = root.querySelector(".custom-pagination");

    // Icons (keep existing design)
    const prevIcon = (paginationEl && paginationEl.querySelector("a img")) ? paginationEl.querySelector("a img").getAttribute("src") : "";
    const nextIcon = (paginationEl && paginationEl.querySelectorAll("a img").length > 1)
      ? paginationEl.querySelectorAll("a img")[1].getAttribute("src")
      : prevIcon;

    const listKey = settings.listPageParam || "list_page";
    const locationSlugMap = settings.locationSlugMap || {};
    const serviceSlugMap = settings.serviceSlugMap || {};
    const defaultPerPage = parseInt(String(settings.perPage || 4), 10) || 4;
    const locKey = settings.urlLocParam || "location";
    const svcKey = settings.urlSvcParam || "service";

    const locDropdownEl = locationInput ? locationInput.closest(".custom-dropdown") : null;
    const svcDropdownEl = serviceInput ? serviceInput.closest(".custom-dropdown") : null;

    /**
     * URL query wins, but only when it names a term this page actually rendered.
     * On a language switch the URL still carries the old language's slug: the
     * slug map may map it to a term ID that is absent from the dropdown, leaving
     * the trigger on its placeholder and no option highlighted. PHP has already
     * resolved the slug into this language for the hidden input, so prefer that
     * over an ID nothing on the page can match.
     */
    const locParam = firstSearchParam(params, [locKey, "location", "ceo_loc"]);
    const svcParam = firstSearchParam(params, [svcKey, "service", "ceo_svc"]);
    const locFromInput = parseInt(locationInput?.value || "0", 10) || 0;
    const svcFromInput = parseInt(serviceInput?.value || "0", 10) || 0;
    const locResolved = resolveSelectedTermId(locDropdownEl, locParam, locationSlugMap, locFromInput);
    const svcResolved = resolveSelectedTermId(svcDropdownEl, svcParam, serviceSlugMap, svcFromInput);

    const state = {
      location: locResolved,
      service: svcResolved,
      locationSlug: (!locResolved && locParam) ? decodeUrlParam(locParam) : "",
      serviceSlug: (!svcResolved && svcParam) ? decodeUrlParam(svcParam) : "",
      paged:
        parseInt(
          params.get(listKey) || params.get("paged") || "1",
          10,
        ) || 1,
      perPage: parseInt(params.get("perPage") || String(defaultPerPage), 10) || defaultPerPage,
    };

    // Sync hidden inputs to resolved state (URL + SSR). Then align dropdown labels (same logic as common.js).
    if (locationInput) locationInput.value = state.location ? String(state.location) : "";
    if (serviceInput) serviceInput.value = state.service ? String(state.service) : "";

    root.querySelectorAll(".custom-dropdown").forEach(function (dropdown) {
      const inp = dropdown.querySelector('input[name="location"], input[name="service"]');
      if (!inp || (inp.name !== "location" && inp.name !== "service")) return;
      dropdown.querySelectorAll("li.active").forEach(function (li) {
        li.classList.remove("active");
      });
      const val = inp.value;
      if (!val) return;
      const trigger = dropdown.querySelector(".selected-text");
      if (!trigger) return;
      let matched = null;
      dropdown.querySelectorAll("li").forEach(function (item) {
        if (item.getAttribute("data-value") === val) {
          item.classList.add("active");
          if (matched === null && !item.classList.contains("is-disabled")) {
            matched = item.textContent;
          }
        }
      });
      if (matched !== null) trigger.textContent = matched;
    });



    async function render() {
      try {
        const listReq = fetchListing({
          restUrl: settings.restUrl,
          nonce: settings.nonce,
          location: state.location,
          service: state.service,
          paged: state.paged,
          perPage: state.perPage,
          locationSlug: state.locationSlug,
          serviceSlug: state.serviceSlug,
          mapAll: false,
        });
        const mapReq = fetchListing({
          restUrl: settings.restUrl,
          nonce: settings.nonce,
          location: state.location,
          service: state.service,
          locationSlug: state.locationSlug,
          serviceSlug: state.serviceSlug,
          mapAll: true,
        }).catch(() => ({ products: [] }));

        const [data, mapData] = await Promise.all([listReq, mapReq]);

        const products = data?.products || [];
        if (typeof window.ceoSuiteUpdateLocationMapProducts === "function") {
          window.ceoSuiteUpdateLocationMapProducts(mapData?.products || []);
        }
        const total = parseInt(data?.total || 0, 10) || 0;
        const pages = parseInt(data?.pages || 1, 10) || 1;

        if (showingEl) {
          showingEl.textContent = i18nFmt(i18n.showingLocations, total);
        }

        if (resultsEl) {
          resultsEl.innerHTML = products.map((p, idx) => buildCard(p, idx, i18n)).join("");
        }

        // Dynamic SEO Update from AJAX Response
        if (data?.seo_title) {
          document.title = data.seo_title;
        }
        if (data?.seo_desc) {
          let metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
            metaDesc.setAttribute("content", data.seo_desc);
          } else {
            metaDesc = document.createElement("meta");
            metaDesc.name = "description";
            metaDesc.content = data.seo_desc;
            document.head.appendChild(metaDesc);
          }
        }

        // Keep a global cache so compare popup can read full product data
        // (workspace repeater + amenities) across pagination/filter changes.
        window.ceoLocationProductCache = window.ceoLocationProductCache || {};
        products.forEach((p) => {
          if (p && p.id) {
            window.ceoLocationProductCache[String(p.id)] = p;
          }
        });

        // Preserve full data for products already selected for compare (other pages).
        const compared = window.ceoLocationCompareSelections || [];
        compared.forEach((s) => {
          if (!s || !s.id) return;
          const sid = String(s.id);
          const existing = window.ceoLocationProductCache[sid] || {};
          window.ceoLocationProductCache[sid] = {
            ...existing,
            ...s,
            id: s.id,
            workspace: Array.isArray(s.workspace) ? s.workspace : existing.workspace,
            amenities: s.amenities && typeof s.amenities === "object" ? s.amenities : existing.amenities,
          };
        });

        if (paginationEl) {
          paginationEl.innerHTML = buildPaginationHtml({
            paged: state.paged,
            pages,
            prevIcon,
            nextIcon,
            prevLabel: i18n.paginationPrevious,
            nextLabel: i18n.paginationNext,
          });
          setActivePagination(paginationEl, state.paged);
        }

        syncBrowserUrl(state, settings, locDropdownEl, svcDropdownEl);
        syncRegionLinks(state, settings);


        if (typeof window.ceoSuiteAfterLocationListRendered === "function") {
          window.ceoSuiteAfterLocationListRendered();
        }
      } catch (e) {
        // fail silently to avoid layout breaking
        if (showingEl) showingEl.textContent = i18nFmt(i18n.showingLocations, 0);
        if (resultsEl) resultsEl.innerHTML = "";
        if (paginationEl) paginationEl.innerHTML = "";
        if (typeof window.ceoSuiteUpdateLocationMapProducts === "function") {
          window.ceoSuiteUpdateLocationMapProducts([]);
        }
      }
    }

    // Bind dropdown changes — navigate to new URL (full page refresh)
    // This ensures WPML resolves the correct translated term on every
    // filter change, and the URL stays clean and shareable.
    function navigateWithFilter(newLocSlug, newSvcSlug) {
      const url = new URL(window.location.href);
      const locKey = settings.urlLocParam || "ceo_loc";
      const svcKey = settings.urlSvcParam || "ceo_svc";

      // Strip all old filter/pagination params.
      ["location", "service", "ceo_loc", "ceo_svc", "list_page", "paged", "perPage"].forEach(
        (k) => url.searchParams.delete(k)
      );

      if (newLocSlug) url.searchParams.set(locKey, newLocSlug);
      if (newSvcSlug) url.searchParams.set(svcKey, newSvcSlug);

      window.location.href = url.toString();
    }

    if (locationInput) {
      locationInput.addEventListener("change", () => {
        const selectedId = String(locationInput.value || "");
        // Read slug from the matching <li data-slug="..."> inside the same dropdown.
        const locDropdown = locationInput.closest(".custom-dropdown");
        const li = locDropdown ? locDropdown.querySelector(`li[data-value="${selectedId}"]`) : null;
        const locSlug = li
          ? (li.getAttribute("data-slug") || slugFromTermId(parseInt(selectedId, 10) || 0, locationSlugMap) || selectedId)
          : (slugFromTermId(parseInt(selectedId, 10) || 0, locationSlugMap) || selectedId);

        // Keep the current service slug in the URL.
        const svcKey = settings.urlSvcParam || "ceo_svc";
        const curSvcParams = new URLSearchParams(window.location.search);
        const curSvc = curSvcParams.get(svcKey) || curSvcParams.get("ceo_svc") || curSvcParams.get("service") || "";

        navigateWithFilter(locSlug, curSvc);
      });
    }
    if (serviceInput) {
      serviceInput.addEventListener("change", () => {
        const selectedId = String(serviceInput.value || "");
        const svcDropdown = serviceInput.closest(".custom-dropdown");
        const li = svcDropdown ? svcDropdown.querySelector(`li[data-value="${selectedId}"]`) : null;
        const svcSlug = li
          ? (li.getAttribute("data-slug") || slugFromTermId(parseInt(selectedId, 10) || 0, serviceSlugMap) || selectedId)
          : (slugFromTermId(parseInt(selectedId, 10) || 0, serviceSlugMap) || selectedId);

        // Keep the current location slug in the URL.
        const locKey = settings.urlLocParam || "ceo_loc";
        const curLocParams = new URLSearchParams(window.location.search);
        const curLoc = curLocParams.get(locKey) || curLocParams.get("ceo_loc") || curLocParams.get("location") || "";

        navigateWithFilter(curLoc, svcSlug);
      });
    }

    // Pagination click
    if (paginationEl) {
      paginationEl.addEventListener("click", (ev) => {
        const a = ev.target.closest("a");
        if (!a || !paginationEl.contains(a)) return;
        const page = parseInt(a.getAttribute("data-page") || "", 10);
        if (!page || a.getAttribute("aria-disabled") === "true") {
          ev.preventDefault();
          return;
        }
        ev.preventDefault();
        state.paged = page;
        render();
      });
    }

    // Initial render
    await render();
  });
})();
