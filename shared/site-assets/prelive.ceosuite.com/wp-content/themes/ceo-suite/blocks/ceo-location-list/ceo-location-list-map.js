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
  let stateBounds = null, outline = null, selected = null, markerByUrl = new Map();
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fitState(animate = false) {
    if (!map || !stateBounds) return;
    map.setMinZoom(0);
    // Start with the offices and their neighbourhoods, not the entire country.
    const offices = [...markerByUrl.values()].map(marker => marker.getLatLng());
    if (offices.length) {
      map.setMaxBounds(stateBounds.pad(.15));
      map.fitBounds(L.latLngBounds(offices), {padding:[40,40],maxZoom:14,animate:animate&&!reducedMotion(),duration:.7});
      return;
    }
    const zoom = map.getBoundsZoom(stateBounds, false, L.point(48,48));
    map.setMinZoom(zoom);
    map.setMaxBounds(stateBounds.pad(.15));
    map.fitBounds(stateBounds,{padding:[24,24],animate:animate&&!reducedMotion(),duration:.7});
  }
  window.ceoSuiteFocusLocation = function(url) {
    const marker=markerByUrl.get(url);
    if (!marker) return;
    map.stop();
    if (selected===url) {selected=null;map.closePopup();fitState(true);}
    else {
      selected=url;
      const zoom=Math.max(map.getMinZoom(),16);
      map.flyTo(marker.getLatLng(),zoom,{animate:!reducedMotion(),duration:.8});
      map.once('moveend',()=>{if(selected===url)marker.openPopup();});
      if(reducedMotion())marker.openPopup();
    }
    document.querySelectorAll('[data-office-card]').forEach(card=>{
      const active=card.dataset.officeCard===selected;
      card.classList.toggle('is-map-selected',active);card.setAttribute('aria-expanded',String(active));
    });
  };

  function getMarkerIcon(Lref) {
    if (!markerIcon) {
      markerIcon = Lref.divIcon({
        className: "ceo-leaflet-marker-wrap",
        html: '<svg class="ceo-leaflet-pin" viewBox="0 0 32 44" aria-hidden="true"><path d="M16 42C13 34 2 23 2 15a14 14 0 0 1 28 0c0 8-11 19-14 27Z" fill="#a51d32" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="#fff"/><path d="M7 13a9 9 0 0 1 9-8" fill="none" stroke="#ffffff80" stroke-width="2" stroke-linecap="round"/></svg>',
        iconSize: [32, 44],
        iconAnchor: [16, 43],
        popupAnchor: [0, -38],
      });
    }
    return markerIcon;
  }

  function initMap(el) {
    if (typeof L === "undefined" || !el) return null;
    const m = L.map(el, {
      scrollWheelZoom: true,
      zoomSnap: 0.25,
      maxBoundsViscosity: 1,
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
      m.invalidateSize({pan:false});
      if (!selected) fitState();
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

  function updateMapFromProducts(products, state) {
    if (!map || !markersLayer || typeof L === "undefined") return;
    markersLayer.clearLayers();
    markerByUrl.clear();selected=null;
    if(outline){map.removeLayer(outline);outline=null;}
    stateBounds=null;
    map.setMaxBounds(null);map.setMinZoom(0);
    if(state?.geometry) {
      outline=L.geoJSON(state.geometry,{interactive:false,style:{color:'#772b35',weight:3,opacity:.9,fillColor:'#baa17b',fillOpacity:.07}}).addTo(map);
      stateBounds=outline.getBounds();
    }
    const bounds = [];
    (Array.isArray(products) ? products : []).forEach((p) => {
      const lat = parseCoord(p?.lat);
      const lng = parseCoord(p?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      bounds.push([lat, lng]);
      const mk = L.marker([lat, lng], { icon: getMarkerIcon(L), title: p.title || "Office", alt: p.title || "Office" });
      mk.bindPopup(buildPopup(p), { minWidth: 240, maxWidth: 268, maxHeight: 320, autoPanPadding: [20, 20], className: "ceo-leaflet-popup" });
      // Keep the preview open when the pointer moves from the pin to its link.
      mk.on("mouseover", () => mk.openPopup());
      mk.on("popupopen", () => {
        const popup = mk.getPopup().getElement();
        popup?.addEventListener("mouseleave", () => mk.closePopup(), { once: true });
      });
      mk.addTo(markersLayer);
      markerByUrl.set(p.permalink || p.view_url,mk);
    });
    if (stateBounds) {
      fitState();
    } else if (bounds.length === 0) {
      map.setView([20, 0], 2);
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
    }
    setTimeout(() => map.invalidateSize(), 60);
  }

  window.ceoSuiteUpdateLocationMapProducts = function (products, state) {
    updateMapFromProducts(products, state);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector(".js-ceo-location-map");
    if (!el || typeof L === "undefined") return;
    initMap(el);
  });
})();
