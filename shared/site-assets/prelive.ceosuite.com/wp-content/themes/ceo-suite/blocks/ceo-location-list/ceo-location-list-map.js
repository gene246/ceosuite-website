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
  let homeView = null, initialPreview = false;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function calculateView() {
    const offices = [...markerByUrl.values()].map(marker => marker.officePosition);
    const size = map.getSize();
    if (!size.x || !size.y || !offices.length) return;
    const bounds = L.latLngBounds(offices);
    // The state sets the zoom-out limit; the office cluster sets the landing view.
    const limit = stateBounds || bounds.pad(.4);
    map.setMinZoom(Math.min(16, map.getBoundsZoom(limit, false, L.point(48,48))));
    map.setMaxBounds(limit.pad(.15));
    const points = offices.map(position => map.project(position, 0));
    const center = points.reduce((sum, point) => sum.add(point), L.point(0,0)).divideBy(points.length);
    // Symmetric extents keep the average pin position in the exact viewport centre.
    const radius = points.reduce((r,p) => L.point(Math.max(r.x, Math.abs(p.x-center.x)), Math.max(r.y, Math.abs(p.y-center.y))), L.point(0,0));
    const framed = L.latLngBounds(map.unproject(center.subtract(radius),0), map.unproject(center.add(radius),0));
    const zoom = offices.length === 1 ? 16.5 : Math.min(18, map.getBoundsZoom(framed, false, L.point(112,128)));
    homeView = {center:map.unproject(center,0), zoom:Math.max(map.getMinZoom(),zoom)};
  }
  function fitOffices(animate = false) {
    if (!map || !homeView) return;
    map.stop();
    map.setView(homeView.center,homeView.zoom,{animate:animate&&!reducedMotion(),duration:.6});
    separatePins();
  }
  function separatePins() {
    if (!map || !homeView) return;
    const size = map.getSize();
    const pins = [...markerByUrl.values()].map(marker => ({marker, origin:map.latLngToContainerPoint(marker.officePosition)}));
    pins.forEach(pin => {pin.point=pin.origin.clone();});
    // Close offices (including different floors) remain individually reachable.
    // Connect displaced pins to their real coordinates instead of moving the office.
    for (let pass=0; pass<24; pass++) {
      for(let i=0;i<pins.length;i++) for(let j=i+1;j<pins.length;j++) {
        const a=pins[i], b=pins[j], delta=b.point.subtract(a.point), distance=delta.distanceTo(L.point(0,0));
        if(distance>=48) continue;
        const offset=(distance ? delta.divideBy(distance) : L.point(1,0)).multiplyBy((48-distance)/2);
        a.point=a.point.subtract(offset);b.point=b.point.add(offset);
      }
    }
    pins.forEach(({marker,origin,point}) => {
      if(origin.x>=0 && origin.x<=size.x && origin.y>=0 && origin.y<=size.y) {
        point=L.point(Math.max(24,Math.min(size.x-24,point.x)),Math.max(52,Math.min(size.y-20,point.y)));
      }
      const displaced=origin.distanceTo(point)>2;
      const position=displaced ? map.containerPointToLatLng(point) : marker.officePosition;
      marker.setLatLng(position);
      marker.connector.setLatLngs(displaced ? [marker.officePosition,position] : []);
      if(marker.isPopupOpen()) positionPreview(marker);
    });
  }
  function positionPreview(marker) {
    const popup=marker.getPopup(), element=popup.getElement(), size=map.getSize();
    if(!element || !size.x) return;
    const anchor=map.latLngToContainerPoint(marker.getLatLng());
    const sideRoom=Math.max(anchor.x,size.x-anchor.x);
    const side=size.x>=520 && sideRoom>=270;
    const right=anchor.x<=size.x/2;
    const available=side ? size.y-72 : Math.max(anchor.y-108,size.y-anchor.y-72);
    const width=side ? Math.min(280,Math.floor(sideRoom-64)) : 240;
    popup.options.minWidth=Math.min(200,width);
    popup.options.maxWidth=width;
    popup.options.maxHeight=Math.max(96,Math.min(440,Math.floor(available)));
    element.style.setProperty('--popup-content-width',width+'px');
    element.classList.toggle('is-side',side);
    element.classList.toggle('is-side-left',side&&!right);
    element.classList.toggle('is-compact',!side&&available<260);
    element.classList.remove('is-below');
    popup.options.offset=L.point(0,7);
    // Relayout the mounted content without rebuilding the enhanced button DOM.
    popup._updateLayout();popup._updatePosition();
    const bounds=map.getContainer().getBoundingClientRect(), box=element.getBoundingClientRect();
    let x=box.left<bounds.left+12 ? bounds.left+12-box.left : Math.min(0,bounds.right-12-box.right);
    let y=7;
    if(side) {
      const left=bounds.left+anchor.x+(right ? 24 : -24-box.width);
      const top=Math.max(bounds.top+12,Math.min(bounds.bottom-12-box.height,bounds.top+anchor.y-22-box.height/2));
      x=left-box.left;
      y+=top-box.top;
      element.style.setProperty('--popup-tip-top',Math.max(18,Math.min(box.height-18,bounds.top+anchor.y-22-top))+'px');
    } else if(box.top<bounds.top+12) {
      element.classList.add('is-below');
      y=box.height+50;
    }
    element.style.setProperty('--popup-tip-shift',(-x)+'px');
    popup.options.offset=L.point(x,y);
    // Relayout the mounted content without rebuilding the enhanced button DOM.
    popup._updateLayout();popup._updatePosition();
  }
  function syncCards() {
    document.querySelectorAll('[data-office-card]').forEach(card=>{
      const active=card.dataset.officeCard===selected;
      card.classList.toggle('is-map-selected',active);card.setAttribute('aria-expanded',String(active));
    });
  }
  window.ceoSuiteFocusLocation = function(url) {
    const marker=markerByUrl.get(url);
    if (!marker) return;
    map.stop();
    initialPreview=false;
    if (selected===url) {selected=null;map.closePopup();fitOffices(true);}
    else {
      selected=url;
      const zoom=Math.max(map.getMinZoom(),16.5);
      map.flyTo(marker.officePosition,zoom,{animate:!reducedMotion(),duration:.6});
      marker.openPopup();
    }
    syncCards();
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
      zoomControl: false,
      zoomAnimation: !reducedMotion(),
      wheelDebounceTime: 80,
      wheelPxPerZoomLevel: 100,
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

    const zoomControl=L.control({position:'topleft'});
    zoomControl.onAdd=()=>{
      const group=L.DomUtil.create('div','directory-map-zoom');
      group.setAttribute('role','group');group.setAttribute('aria-label','Map zoom');
      L.DomEvent.disableClickPropagation(group);
      L.DomEvent.disableScrollPropagation(group);
      let targetZoom=null;
      const buttons=[];
      const update=()=>buttons.forEach(({button,step})=>{
        const zoom=targetZoom??m.getZoom();
        button.disabled=step>0 ? zoom>=m.getMaxZoom() : zoom<=m.getMinZoom();
      });
      for(const step of [1,-1]) {
        const button=document.createElement('button');
        button.type='button';button.className='directory-map-zoom-button';
        button.setAttribute('aria-label',step>0?'Zoom in':'Zoom out');
        button.title=step>0?'Zoom in':'Zoom out';
        button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6'+(step>0?'M10.5 7.5v6':'')+'"/></svg>';
        button.addEventListener('click',()=>{
          const next=Math.max(m.getMinZoom(),Math.min(m.getMaxZoom(),(targetZoom??m.getZoom())+step));
          m.stop();targetZoom=next;
          m.flyTo(m.getCenter(),next,{animate:!reducedMotion(),duration:.48});
          update();
        });
        buttons.push({button,step});group.append(button);
      }
      m.on('zoomend zoomlevelschange',()=>{targetZoom=null;update();});
      update();
      return group;
    };
    zoomControl.addTo(m);

    const actions=document.createElement('div');
    actions.className='directory-map-actions';
    const reset=document.createElement('button');
    reset.type='button';reset.className='directory-map-recenter';
    reset.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg><span>Re-center</span>';
    reset.setAttribute('aria-label','Re-center map on all offices');
    reset.addEventListener('click',()=>{selected=null;initialPreview=false;map.closePopup();syncCards();calculateView();fitOffices(true);});
    actions.append(reset);el.after(actions);
    m.on('zoomend moveend',separatePins);

    const fixSize = () => {
      if(!el.clientWidth || !el.clientHeight) return;
      m.invalidateSize({pan:false});
      calculateView();
      if (!selected) fitOffices();
      if(initialPreview && markerByUrl.size===1) [...markerByUrl.values()][0].openPopup();
      m.eachLayer(layer=>{if(layer instanceof L.Popup && layer.isOpen())layer.update();});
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
      h += `<a class="ceo-leaflet-popup-button" data-ceo-button="primary" href="${link}"${target}>${vo} ↗</a>`;
    }
    return h;
  }

  function updateMapFromProducts(products, state) {
    if (!map || !markersLayer || typeof L === "undefined") return;
    markersLayer.clearLayers();
    markerByUrl.clear();selected=null;homeView=null;initialPreview=false;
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
      mk.officePosition=L.latLng(lat,lng);
      mk.connector=L.polyline([],{color:'#772b35',weight:1.5,opacity:.65,interactive:false}).addTo(markersLayer);
      mk.bindPopup(buildPopup(p), { minWidth: 200, maxWidth: 268, maxHeight: 160, autoPan:false, className: "ceo-leaflet-popup" });
      let closeTimer, exitAnimation, popupResize;
      const keepOpen=()=>{
        clearTimeout(closeTimer);exitAnimation?.cancel();exitAnimation=null;
        if(!mk.isPopupOpen()) mk.openPopup();
      };
      const closePreview=()=>{
        clearTimeout(closeTimer);
        closeTimer=setTimeout(()=>{
          const popup=mk.getPopup().getElement();
          if(!popup || mk.getElement()?.matches(':hover') || popup.matches(':hover') || popup.contains(document.activeElement)) return;
          initialPreview=false;
          if(reducedMotion()){mk.closePopup();return;}
          exitAnimation=popup.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'});
          exitAnimation.onfinish=()=>mk.closePopup();
        },240);
      };
      mk.on('mouseover',keepOpen);
      mk.on('mouseout',closePreview);
      mk.on("popupopen", () => {
        positionPreview(mk);
        const popup = mk.getPopup().getElement();
        popupResize?.disconnect();
        popupResize=new ResizeObserver(()=>{if(mk.isPopupOpen())positionPreview(mk);});
        popupResize.observe(popup.querySelector('.leaflet-popup-content-wrapper'));
        popup.onmouseenter=keepOpen;popup.onmouseleave=closePreview;
        popup.onfocusin=keepOpen;popup.onfocusout=closePreview;
        if(!reducedMotion()) {
          popup.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});
          popup.querySelector('.leaflet-popup-content-wrapper').animate(
            [{transform:popup.classList.contains('is-side') ? `translateX(${popup.classList.contains('is-side-left') ? 10 : -10}px) scale(.97)` : `translateY(${popup.classList.contains('is-below') ? -10 : 10}px) scale(.97)`},{transform:'translate(0) scale(1)'}],
            {duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
        }
      });
      mk.on('popupclose',()=>{popupResize?.disconnect();clearTimeout(closeTimer);initialPreview=false;if(selected===(p.permalink||p.view_url)){selected=null;syncCards();}});
      mk.addTo(markersLayer);
      mk.getElement().addEventListener('focus',keepOpen);
      mk.getElement().addEventListener('blur',closePreview);
      markerByUrl.set(p.permalink || p.view_url,mk);
    });
    calculateView();
    if (bounds.length === 0) {
      map.setView([20, 0], 2);
    } else {
      fitOffices();
      if(bounds.length===1){initialPreview=true;[...markerByUrl.values()][0].openPopup();}
    }
    syncCards();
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
