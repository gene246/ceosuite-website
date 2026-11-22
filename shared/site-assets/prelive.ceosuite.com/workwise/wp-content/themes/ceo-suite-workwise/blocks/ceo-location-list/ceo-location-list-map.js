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
      markerIcon = Lref.divIcon({
        className: "ceo-leaflet-marker-wrap",
        html:
          '<div class="ceo-leaflet-marker-pin" aria-hidden="true"><span class="ceo-leaflet-marker-dot"></span></div>',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -34],
      });
    }
    return markerIcon;
  }

  function initMap(el) {
    if (typeof L === "undefined" || !el) return null;
    const m = L.map(el, {
      scrollWheelZoom: true,
      attributionControl: true,
    }).setView([20, 0], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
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
    const title = escapeHtml(p?.title || "");
    const addr = escapeHtml(p?.address || "");
    const phone = escapeHtml(p?.phone || "");
    const link = p?.permalink ? escapeHtml(p.permalink) : "";
    let h = `<strong class="ceo-leaflet-popup-title">${title}</strong>`;
    if (addr) h += `<div class="ceo-leaflet-popup-addr">${addr}</div>`;
    if (phone) h += `<div class="ceo-leaflet-popup-phone">${phone}</div>`;
    if (link) {
      const vo = escapeHtml(
        (window.ceoLocationListSettings && window.ceoLocationListSettings.i18n && window.ceoLocationListSettings.i18n.viewOfficeMap) ||
          "View office",
      );
      h += `<p class="ceo-leaflet-popup-link"><a href="${link}">${vo}</a></p>`;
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
      mk.bindPopup(buildPopup(p), { maxWidth: 280 });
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
