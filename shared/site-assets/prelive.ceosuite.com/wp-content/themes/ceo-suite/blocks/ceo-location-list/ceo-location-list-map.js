(() => {
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function parseCoord(v) {
    if (v == null || v === "") return NaN;
    const n = parseFloat(String(v).trim().replace(/,/g, "."));
    return Number.isFinite(n) ? n : NaN;
  }

  let map = null;
  let markersLayer = null;
  let markerIcon = null;

  function getMarkerIcon(Lref) {
    if (!markerIcon) {
      // Round white badge with the CEO mark, centred on the location.
      const logoUrl = `${(window.ceoLocationListSettings && window.ceoLocationListSettings.themeUrl) || ""}/resources/images/icons/ceo-map-marker.svg`;
      markerIcon = Lref.divIcon({
        className: "ceo-leaflet-marker-wrap",
        html: `<div class="ceo-leaflet-marker-badge" aria-hidden="true"><img src="${escapeHtml(logoUrl)}" alt="" width="28" height="12"></div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -24],
      });
    }
    return markerIcon;
  }

  function initMap(el) {
    if (typeof L === "undefined" || !el) return null;
    const m = L.map(el, {
      scrollWheelZoom: true,
      attributionControl: true,
    }).setView([20, 0], 20);

    // Tile provider comes from CEO_MAP_TILE_URL in wp-config.php (keyed, low-label
    // style); without it, fall back to the tiles the map has always used.
    const settings = window.ceoLocationListSettings || {};
    const credit =
      '<a href="https://visibleone.com/" target="_blank" rel="noopener noreferrer">Powered by Visible One</a>';
    // Default: Google roadmap tiles restyled via the unofficial "apistyle" parameter
    // into a light, low-label map — grey land, white roads, blue water, green
    // parks, area names only (no shops, road names or transit). If Google ever
    // drops the parameter, tiles still load in their normal style.
    // Rule = feature type (s.t) | element (s.e) | styler (p.v visibility, p.c #AARRGGBB).
    const mapStyle = [
      "s.t:5|s.e:g|p.c:#fff1f1f3", // land
      "s.t:2|s.e:l|p.v:off", // shop/restaurant/landmark labels & icons
      "s.t:36|s.e:g|p.c:#fff1f1f3", // hospital areas (pink by default)
      "s.t:37|s.e:g.f|p.c:#ffc3ebc0", // parks
      "s.t:3|s.e:l|p.v:off", // road names
      "s.t:3|s.e:g|p.c:#ffffffff", // roads
      "s.t:4|p.v:off", // transit lines
      "s.t:66|p.v:off", // transit stations
      "s.t:6|s.e:g|p.c:#ffc9ddf5", // water
      "s.t:6|s.e:l|p.v:off", // water names
      "s.t:1|s.e:g|p.v:off", // admin borders
      "s.t:21|p.v:off", // land parcels
      "s.t:20|s.e:l.t.f|p.c:#ff8a90a6", // neighbourhood names, muted
      "s.t:20|s.e:l.t.s|p.c:#ffffffff",
      "s.t:19|s.e:l.t.f|p.c:#ff1f1f1f", // city names, dark
      "s.t:19|s.e:l.t.s|p.c:#ffffffff",
    ].join(",");
    // Map labels follow the page language (WPML code, e.g. "zh-hk" → "zh-HK", "en-sg" → "en").
    const pageLang = String(settings.lang || "en").toLowerCase();
    const mapLang = pageLang.startsWith("zh-") ? `zh-${pageLang.split("-")[1].toUpperCase()}` : pageLang.split("-")[0];
    const tileUrl =
      settings.mapTileUrl ||
      `https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=${encodeURIComponent(mapLang)}&apistyle=${encodeURIComponent(mapStyle)}`;
    const attribution = settings.mapTileUrl && settings.mapTileAttribution
      ? `${settings.mapTileAttribution} | ${credit}`
      : credit;
    L.tileLayer(tileUrl, {
      maxZoom: 20,
      attribution,
    }).addTo(m);
    markersLayer = L.layerGroup().addTo(m);
    map = m;

    const fixSize = () => {
      m.invalidateSize();
    };
    setTimeout(fixSize, 120);
    window.addEventListener("resize", fixSize);

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => fixSize());
      ro.observe(el);
    }

    return m;
  }

  function buildPopup(p) {
    const i18n = (window.ceoLocationListSettings && window.ceoLocationListSettings.i18n) || {};
    const title = escapeHtml(p?.title || "");
    const image = p?.image ? escapeHtml(p.image) : "";
    const addr = escapeHtml(p?.address || "");
    const phone = escapeHtml(p?.phone || "");
    const price = escapeHtml(p?.starting_price || "");
    const priceLabel = escapeHtml(p?.starting_price_label || i18n.startingFrom || "Private Office starting from");
    const link = p?.view_url || p?.permalink ? escapeHtml(p.view_url || p.permalink) : "";
    const target = p?.view_target === "_blank" ? ' target="_blank" rel="noopener noreferrer"' : "";
    let h = "";
    if (image) {
      h += `<img class="ceo-leaflet-popup-image" src="${image}" alt="${title}" loading="lazy">`;
    }
    h += `<strong class="ceo-leaflet-popup-title">${title}</strong>`;
    if (addr) h += `<div class="ceo-leaflet-popup-addr">${addr}</div>`;
    if (phone) h += `<div class="ceo-leaflet-popup-phone">${phone}</div>`;
    if (price) {
      h += `<div class="ceo-leaflet-popup-price">${priceLabel} <span>${price}</span></div>`;
    }
    // Products of the selected service at this location (empty without a service filter).
    const priceList = Array.isArray(p?.price_list) ? p.price_list : [];
    if (priceList.length) {
      h += `<ul class="ceo-leaflet-popup-price-list">`;
      priceList.forEach((item) => {
        h += `<li><span class="ceo-leaflet-popup-price-list-price">${escapeHtml(item?.price)} / ${escapeHtml(item?.unit)}</span></li>`;
      });
      h += `</ul>`;
    }
    if (link) {
      const vo = escapeHtml(i18n.viewOffice || "View Office");
      h += `<a class="ceo-leaflet-popup-button" href="${link}"${target}>${vo}</a>`;
    }
    return h;
  }

  function updateMapFromProducts(products) {
    if (!map || !markersLayer || typeof L === "undefined") return;
    markersLayer.clearLayers();
    const bounds = [];
    (Array.isArray(products) ? products : []).forEach((p) => {
      const lat = parseCoord(p?.lat);
      const lng = parseCoord(p?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      bounds.push([lat, lng]);
      const mk = L.marker([lat, lng], { icon: getMarkerIcon(L) });
      mk.bindPopup(buildPopup(p), { minWidth: 260, maxWidth: 280, className: "ceo-leaflet-popup" });
      mk.addTo(markersLayer);
    });
    if (bounds.length === 0) {
      map.setView([20, 0], 2);
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
    }
    setTimeout(() => map.invalidateSize(), 60);
  }

  window.ceoSuiteUpdateLocationMapProducts = function (products) {
    updateMapFromProducts(products);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector(".js-ceo-location-map");
    if (!el || typeof L === "undefined") return;
    initMap(el);
  });
})();
