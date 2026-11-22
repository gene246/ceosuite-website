(() => {
  const MAX = (function readCompareMax() {
    const n = parseInt(String(window.ceoLocationListSettings?.compareMax ?? 3), 10);
    return Number.isFinite(n) && n > 0 ? n : 3;
  })();
  const STORAGE_KEY = 'ceoSuiteLocationCompare';

  function i18nFmt(fmt, ...args) {
    if (typeof window.ceoSuiteI18nFormat === 'function') {
      return window.ceoSuiteI18nFormat(fmt, ...args);
    }
    let s = String(fmt ?? '');
    let i = 0;
    s = s.replace(/%(\d+)\$d/g, (_, n) => String(args[parseInt(n, 10) - 1] ?? ''));
    s = s.replace(/%d/g, () => String(args[i++] ?? ''));
    return s;
  }

  function getI18n() {
    return (window.ceoLocationListSettings && window.ceoLocationListSettings.i18n) || {};
  }

  /** @typedef {{ id: string, title: string, image: string, permalink: string, workspace: any[], amenities: Record<string, boolean> }} CompareItem */

  function loadPersistedSelections() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((item) => item && item.id != null && String(item.id) !== '')
        .slice(0, MAX)
        .map((item) => ({
          id: String(item.id),
          title: item.title || '',
          image: item.image || '',
          permalink: item.permalink || '',
          workspace: Array.isArray(item.workspace) ? item.workspace : [],
          amenities: item.amenities && typeof item.amenities === 'object' ? item.amenities : {},
        }));
    } catch (e) {
      return [];
    }
  }

  function savePersistedSelections(items) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX)));
    } catch (e) {
      /**/
    }
  }

  /** @type {CompareItem[]} */
  window.ceoLocationCompareSelections = loadPersistedSelections();

  function snapshotFromCheckbox(cb) {
    const id = cb.getAttribute('data-product-id') || '';
    if (!id) return null;
    const cache = window.ceoLocationProductCache || {};
    const p = cache[id] || {};
    return {
      id: String(id),
      title: p.title || cb.getAttribute('data-product-title') || '',
      image: p.image || cb.getAttribute('data-product-image') || '',
      permalink: p.permalink || cb.getAttribute('data-product-permalink') || '',
      workspace: Array.isArray(p.workspace) ? p.workspace : [],
      amenities: p.amenities && typeof p.amenities === 'object' ? p.amenities : {},
    };
  }

  function q(sel, root = document) {
    return root.querySelector(sel);
  }
  function qa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  /** Ordered selection (survives pagination / DOM replacement). */
  function getCompareSelections() {
    return window.ceoLocationCompareSelections.slice(0, MAX);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setCheckboxEnabledState(selectedIds) {
    const checkedCount = selectedIds.length;
    const shouldDisableOthers = checkedCount >= MAX;
    qa('.js-compare-checkbox').forEach((cb) => {
      if (cb.checked) return;
      cb.disabled = shouldDisableOthers;
    });
  }

  function clearSlot(slotEl) {
    if (!slotEl) return;
    slotEl.removeAttribute('data-product-id');

    const placeholder = slotEl.querySelector('.js-compare-placeholder');
    const filled = slotEl.querySelector('.js-compare-filled');
    const img = slotEl.querySelector('.js-compare-product-image');
    const titleEl = slotEl.querySelector('.js-compare-title');
    const removeBtn = slotEl.querySelector('.js-compare-remove');

    if (placeholder) placeholder.classList.remove('hidden');
    if (filled) filled.classList.add('hidden');
    if (img) {
      img.setAttribute('src', '');
      img.setAttribute('alt', '');
    }
    if (titleEl) {
      titleEl.textContent = '';
    }
    if (removeBtn) {
      removeBtn.disabled = true;
      removeBtn.setAttribute('aria-disabled', 'true');
    }
  }

  function fillSlot(slotEl, product) {
    if (!slotEl) return;
    slotEl.setAttribute('data-product-id', product.id);

    const placeholder = slotEl.querySelector('.js-compare-placeholder');
    const filled = slotEl.querySelector('.js-compare-filled');
    const img = slotEl.querySelector('.js-compare-product-image');
    const titleEl = slotEl.querySelector('.js-compare-title');
    const removeBtn = slotEl.querySelector('.js-compare-remove');

    if (placeholder) placeholder.classList.add('hidden');
    if (filled) filled.classList.remove('hidden');

    if (img && product.image) {
      img.setAttribute('src', product.image);
      img.setAttribute('alt', product.title || '');
    }
    if (titleEl) {
      titleEl.textContent = product.title || '';
    }
    if (removeBtn) {
      removeBtn.disabled = false;
      removeBtn.setAttribute('aria-disabled', 'false');
    }
  }

  function syncDomCheckboxesToSelections() {
    const ids = new Set(getCompareSelections().map((s) => String(s.id)));
    qa('.js-compare-checkbox').forEach((cb) => {
      const id = cb.getAttribute('data-product-id');
      cb.checked = id ? ids.has(String(id)) : false;
    });
  }

  function renderCompare() {
    const selected = getCompareSelections();
    const i18n = getI18n();
    const desktopBox = q('.js-compare-desktop');
    const mobileBar = q('.js-compare-mobile');
    const mobileCount = q('.js-compare-count');
    const maxMsg = q('.js-compare-max-message');

    if (desktopBox) {
      if (selected.length > 0) desktopBox.classList.remove('hidden');
      else desktopBox.classList.add('hidden');
    }
    if (mobileBar) {
      if (selected.length > 0) mobileBar.classList.remove('hidden');
      else mobileBar.classList.add('hidden');
    }
    if (mobileCount) {
      mobileCount.textContent = i18nFmt(i18n.comparingBuildings, selected.length, MAX);
    }
    if (maxMsg) {
      maxMsg.textContent = i18nFmt(i18n.maxCompareMessage, MAX);
      if (selected.length >= MAX) maxMsg.classList.remove('hidden');
      else maxMsg.classList.add('hidden');
    }

    // Render into slots (desktop + mobile)
    const allSlotGroups = [
      qa('.js-compare-desktop .js-compare-slot'),
      qa('.js-compare-mobile .js-compare-slot'),
    ];

    allSlotGroups.forEach((slots) => {
      for (let i = 0; i < MAX; i++) {
        const slot = slots[i];
        const product = selected[i];
        if (!slot) continue;
        if (product) fillSlot(slot, product);
        else clearSlot(slot);
      }
    });

    syncDomCheckboxesToSelections();
    setCheckboxEnabledState(selected.map((p) => p.id));
    renderComparePopup(selected);
  }

  function buildPopupCenterCell(product, themeUrl, closeAlt) {
    if (!product) return '<td class="pb-3"></td>';
    const altClose = escapeHtml(closeAlt || '');
    return `
      <td class="pb-3" data-product-id="${escapeHtml(product.id || '')}">
        <div>
          <div class="relative rounded-[10px] overflow-hidden bg-gradient-to-b from-transparent via-transparent to-black/70">
            <button class="js-compare-remove absolute right-[7px] top-[7px] bg-white w-[22px] aspect-square z-[2] rounded-[10px]" type="button">
              <img src="${escapeHtml(themeUrl)}/resources/images/icons/close-white.svg" alt="${altClose}">
            </button>
            <img src="${escapeHtml(product.image || '')}" alt="${escapeHtml(product.title || '')}" class="aspect-[253/220] object-cover w-full mix-blend-multiply">
          </div>
          <span class="inline-block mt-[10px] text-grey font-primary text-body-extra-small leading-[normal] font-bold">${escapeHtml(product.title || '')}</span>
        </div>
      </td>
    `;
  }

  function normalizeWorkspace(workspace) {
    if (!Array.isArray(workspace)) return [];
    return workspace
      .map((row) => ({
        type: String(row?.type || '').trim(),
        information: String(row?.information || '').trim(),
      }))
      .filter((row) => row.type);
  }

  function renderComparePopup(selected) {
    const table = q('.js-compare-popup-table');
    if (!table) return;

    const i18n = getI18n();
    const emptyCell = i18n.tableCellEmpty || '-';
    const themeUrl = (window.ceoLocationListSettings && window.ceoLocationListSettings.themeUrl) || '';
    const tickIcon = `${themeUrl}/resources/images/icons/mdi_tick-circle.svg`;
    const closeAlt = i18n.close || '';

    const colA = selected[0] || null;
    const colB = selected[1] || null;
    const colC = selected[2] || null;

    const allWorkspaceTypes = [];
    [colA, colB, colC].forEach((p) => {
      normalizeWorkspace(p?.workspace).forEach((row) => {
        if (!allWorkspaceTypes.includes(row.type)) allWorkspaceTypes.push(row.type);
      });
    });

    function workspaceInfoFor(product, type) {
      if (!product) return '';
      const row = normalizeWorkspace(product.workspace).find((r) => r.type === type);
      return row ? row.information : '';
    }

    function workspaceTd(info) {
      const raw = (info || '').trim();
      return raw ? raw : escapeHtml(emptyCell);
    }

    const workspaceRowsHtml = allWorkspaceTypes.length
      ? allWorkspaceTypes
          .map((type) => `
            <tr>
              <td class="2xl:w-[280px] w-[200px]">${escapeHtml(type)}</td>
              <td>${workspaceTd(workspaceInfoFor(colA, type))}</td>
              <td>${workspaceTd(workspaceInfoFor(colB, type))}</td>
              <td>${workspaceTd(workspaceInfoFor(colC, type))}</td>
            </tr>
          `)
          .join('')
      : `
          <tr>
            <td class="2xl:w-[280px] w-[200px]">${escapeHtml(i18n.workspace || '')}</td>
            <td>${escapeHtml(emptyCell)}</td><td>${escapeHtml(emptyCell)}</td><td>${escapeHtml(emptyCell)}</td>
          </tr>
        `;

    function amenityCell(product, key) {
      if (!product) return `<td>${escapeHtml(emptyCell)}</td>`;
      const hasAmenity = Boolean(product.amenities && product.amenities[key]);
      return hasAmenity
        ? `<td><img src="${escapeHtml(tickIcon)}" alt="" /></td>`
        : `<td>${escapeHtml(emptyCell)}</td>`;
    }

    table.innerHTML = `
      <tr>
        <td class="2xl:w-[280px] w-[200px]  pb-3">
          <h6 class="heading6 font-bold text-red leading-[normal] font-primary 2xl:min-w-[233px]">${escapeHtml(i18n.compareCenters || '')}</h6>
        </td>
        ${buildPopupCenterCell(colA, themeUrl, closeAlt)}
        ${buildPopupCenterCell(colB, themeUrl, closeAlt)}
        ${buildPopupCenterCell(colC, themeUrl, closeAlt)}
      </tr>
      <tr>
        <td colspan="4" class="border-t border-t-gainsboro pt-8">
          <h6 class="text-body-medium font-bold text-red leading-[normal] font-primary">${escapeHtml(i18n.workspace || '')}</h6>
        </td>
      </tr>
      ${workspaceRowsHtml}
      <tr>
        <td colspan="4" class="border-t border-t-gainsboro pt-8">
          <h6 class="text-body-medium font-bold text-red leading-[normal] font-primary">${escapeHtml(i18n.amenities || '')}</h6>
        </td>
      </tr>
      <tr>
        <td class="2xl:w-[280px] w-[200px]">${escapeHtml(i18n.parking || '')}</td>
        ${amenityCell(colA, 'parking')}
        ${amenityCell(colB, 'parking')}
        ${amenityCell(colC, 'parking')}
      </tr>
      <tr>
        <td class="2xl:w-[280px] w-[200px]">${escapeHtml(i18n.expressoBar || '')}</td>
        ${amenityCell(colA, 'expresso')}
        ${amenityCell(colB, 'expresso')}
        ${amenityCell(colC, 'expresso')}
      </tr>
      <tr>
        <td colspan="4" class="border-t border-t-gainsboro pt-8">
          <span class="text-eyebrow font-medium text-black leading-[normal] uppercase">${escapeHtml(i18n.pricingDisclaimer || '')}</span>
        </td>
      </tr>
    `;
  }

  function uncheckByProductId(productId) {
    if (!productId) return;
    window.ceoLocationCompareSelections = window.ceoLocationCompareSelections.filter(
      (s) => String(s.id) !== String(productId),
    );
    savePersistedSelections(window.ceoLocationCompareSelections);

    const cb = q(`.js-compare-checkbox[data-product-id="${CSS.escape(String(productId))}"]`);
    if (cb) cb.checked = false;
    renderCompare();
  }

  document.addEventListener('change', (e) => {
    const cb = e.target && e.target.matches ? e.target : null;
    if (!cb || !cb.matches('.js-compare-checkbox')) return;

    const pid = cb.getAttribute('data-product-id') || '';
    if (!pid) return;

    let list = [...window.ceoLocationCompareSelections];

    if (cb.checked) {
      const exists = list.some((s) => String(s.id) === String(pid));
      if (exists) {
        renderCompare();
        return;
      }
      if (list.length >= MAX) {
        cb.checked = false;
        renderCompare();
        return;
      }
      const snap = snapshotFromCheckbox(cb);
      if (snap) list.push(snap);
    } else {
      list = list.filter((s) => String(s.id) !== String(pid));
    }

    window.ceoLocationCompareSelections = list.slice(0, MAX);
    savePersistedSelections(window.ceoLocationCompareSelections);
    renderCompare();
  });

  /** Called after AJAX listing re-render so checkboxes sync with persisted selection. */
  window.ceoSuiteAfterLocationListRendered = function ceoSuiteAfterLocationListRendered() {
    renderCompare();
  };

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.js-compare-remove') : null;
    if (!btn) return;
    e.preventDefault();

    const slot = btn.closest('.js-compare-slot');
    const popupCell = btn.closest('td[data-product-id]');
    const productId = slot ? slot.getAttribute('data-product-id') : (popupCell ? popupCell.getAttribute('data-product-id') : '');
    if (productId) {
      uncheckByProductId(productId);
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    renderCompare();
  });
})();
