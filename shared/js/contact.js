/**
 * shared/js/contact.js  -  WhatsApp + email "contact me" engine
 * ===========================================================================
 * The site has no backend, so there is no form submission to a server.
 * Instead every enquiry is handed over to the visitor's own WhatsApp / email
 * app with the message ALREADY WRITTEN for them:
 *
 *     WhatsApp  →  https://wa.me/<number>?text=<message>
 *     Email     →  mailto:<address>?subject=<subject>&body=<message>
 *
 * Where do the number and address come from?
 *   .env  →  `npm run env`  →  shared/js/env.generated.js  →  window.__ENV__
 *   (CEOSUITE_WHATSAPP_NUMBER / CEOSUITE_CONTACT_EMAIL and the WORKWISE_ pair)
 *
 * Where does the message text come from?
 *   `window.CONTACT_TEMPLATES` - defined per site in
 *   ceosuite/data/contact-templates.js and workwise/data/contact-templates.js.
 *   Edit those files to change the wording; no code changes needed.
 *
 * ---------------------------------------------------------------------------
 * HOW TO USE IT IN HTML
 * ---------------------------------------------------------------------------
 * 1) A plain button / link (no form). Pick a template and (optionally) pass
 *    values for its {placeholders} with data-var-* attributes:
 *
 *      <a href="#" data-contact="whatsapp" data-template="tour"
 *         data-var-location="Centennial Tower">Book a tour</a>
 *
 *      <a href="#" data-contact="email" data-template="general">Email us</a>
 *
 * 2) A form. Give it `data-contact-form` + `data-template`. Each input's
 *    `name` becomes a {placeholder}. Two buttons choose the channel:
 *
 *      <form data-contact-form data-template="enquiry">
 *        <input name="name" required> ...
 *        <button type="button" data-channel="whatsapp">Send via WhatsApp</button>
 *        <button type="button" data-channel="email">Send via Email</button>
 *      </form>
 *
 * ---------------------------------------------------------------------------
 * TEMPLATE SYNTAX  (see ceosuite/data/contact-templates.js)
 * ---------------------------------------------------------------------------
 *   subject: 'Enquiry: {interest}'
 *   body:    'Hello, I would like to enquire.\n\n{details}'
 *   - {details} creates paragraphs from the supplied enquiry fields.
 *   - WhatsApp values are bold; formatted email HTML is available for copying.
 *   - {name} is replaced by the form field / data-var-name value.
 *   - A line whose placeholders are ALL empty is dropped, so optional fields
 *     (e.g. company) never leave an ugly "from ." in the message.
 * ===========================================================================
 */
(function () {
  'use strict';

  var SITE = document.documentElement.getAttribute('data-site'); // 'ceosuite' | 'workwise'
  var ENV = ((window.__ENV__ || {})[SITE]) || {};
  var TEMPLATES = window.CONTACT_TEMPLATES || {};

  /* ---------- 1. Message building ---------------------------------------- */

  /** Replace {placeholders} in one string. Returns {text, hadPlaceholders, allEmpty}. */
  function fill(str, vars) {
    var had = false, nonEmpty = false;
    var text = String(str).replace(/\{(\w+)\}/g, function (_, key) {
      had = true;
      var v = vars[key] == null ? '' : String(vars[key]).trim();
      if (v) nonEmpty = true;
      return v;
    });
    return { text: text, had: had, allEmpty: had && !nonEmpty };
  }

  /** Fill a multi-line template; drops lines whose placeholders are all empty. */
  function fillMultiline(str, vars) {
    return String(str).split('\n').map(function (line) { return fill(line, vars); })
      .filter(function (r) { return !r.allEmpty; })
      .map(function (r) { return r.text; })
      .join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /** Public: build {subject, body} for a template key + values. */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function enquiryDetails(vars) {
    const paragraphs = [], identity = [], preferences = [], schedule = [], contact = [];
    if (vars.fullName) identity.push('My name is ' + vars.fullName + (vars.company ? ', and I represent ' + vars.company : '') + '.');
    else if (vars.company) identity.push('I represent ' + vars.company + '.');
    if (vars.job) identity.push('My position is ' + vars.job + '.');
    const area = [...new Set([vars.cityChoice, vars.country].filter(Boolean))].join(', ');
    if (vars.location) preferences.push('My preferred office is ' + vars.location + (area ? ' in ' + area : '') + '.');
    else if (area) preferences.push('I am interested in options in ' + area + '.');
    const interests = [...new Set([vars.interest, vars.service, vars.space].filter(Boolean))];
    if (interests.length) preferences.push('I am interested in ' + interests.join(', ') + '.');
    if (vars.people) preferences.push('The space would accommodate ' + vars.people + ' people.');
    if (vars.duration) preferences.push('My preferred booking duration is ' + vars.duration + '.');
    if (vars.property) preferences.push('I would like to discuss a partnership for ' + vars.property + '.');
    if (vars.askingRent) preferences.push('The asking rent is ' + vars.askingRent + '.');
    const dates = vars.dates || vars.date, time = vars.timeRange || vars.time;
    if (dates) schedule.push('My preferred ' + (vars.dates ? 'dates are ' : 'date is ') + dates + (time ? ', at ' + time : '') + '.');
    else if (time) schedule.push('My preferred time is ' + time + '.');
    if (vars.startDate) schedule.push('I would like to start on ' + vars.startDate + '.');
    if (vars.timeZone) schedule.push('These times are in ' + vars.timeZone + '.');
    if (vars.estimate) schedule.push('The estimated total is ' + vars.estimate + ', subject to confirmation.');
    if (vars.email || vars.phone) contact.push('You can reach me ' + [vars.email && 'by email at ' + vars.email, vars.phone && 'by phone on ' + vars.phone].filter(Boolean).join(' or ') + '.');
    if (vars.contact) contact.push('My preferred contact details are ' + vars.contact + '.');
    const introduction = [...identity, ...preferences, ...schedule];
    if (introduction.length) paragraphs.push(introduction.join(' '));
    for (const key of ['message','remark','notes']) if (vars[key]) paragraphs.push(vars[key]);
    if (contact.length) paragraphs.push(contact.join(' '));
    return paragraphs.join('\n\n');
  }

  function buildMessage(templateKey, vars, channel = 'email') {
    vars = { ...(vars || {}) };
    vars.fullName = vars.name || [vars.firstName, vars.lastName].filter(Boolean).join(' ');
    var entry = TEMPLATES[templateKey] || TEMPLATES.general || { subject: 'Enquiry', body: 'Hello, I would like to know more.' };
    var tpl = entry[channel] || entry;
    function render(format) {
      const values = {};
      for (const [key, value] of Object.entries(vars)) {
        const text = value == null ? '' : String(value).trim();
        values[key] = !text ? '' : format === 'html' ? '<strong>' + escapeHtml(text) + '</strong>' : format === 'whatsapp' ? '*' + text + '*' : text;
      }
      values.details = enquiryDetails(values);
      const body = fillMultiline(format === 'html' ? escapeHtml(tpl.body || '') : tpl.body || '', values);
      return format === 'html' ? body.split('\n\n').map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('') : body;
    }
    return {
      subject: fill(tpl.subject || '', vars).text.trim().replace(/\s+[-–—]$/, ''),
      body: render(channel),
      html: channel === 'email' ? render('html') : undefined,
    };
  }

  async function copyEmail(templateKey, vars) {
    try {
      const msg = buildMessage(templateKey, vars, 'email');
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([msg.html], {type:'text/html'}),
        'text/plain': new Blob([msg.body], {type:'text/plain'})
      })]);
      toast('Formatted email copied. Open Email, select the message body and paste to keep bold details.');
      return true;
    } catch (_) {
      toast('Formatted copying is unavailable. Open Email to use the plain-text version.');
      return false;
    }
  }

  /* ---------- 2. URL building -------------------------------------------- */

  function whatsappUrl(text) {
    return 'https://wa.me/' + ENV.whatsapp + '?text=' + encodeURIComponent(text);
  }
  function mailtoUrl(subject, body) {
    // mailto: wants CRLF line breaks inside the body.
    return 'mailto:' + ENV.email + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
  }

  /** Is this channel configured in .env? */
  function isConfigured(channel) { return channel === 'whatsapp' ? !!ENV.whatsapp : !!ENV.email; }

  /** Build the final URL for a channel + template + values. */
  function urlFor(channel, templateKey, vars) {
    var msg = buildMessage(templateKey, vars || {}, channel);
    return channel === 'whatsapp' ? whatsappUrl(msg.body) : mailtoUrl(msg.subject, msg.body);
  }

  /* ---------- 3. Toast (tiny feedback bubble) ---------------------------- */

  var toastTimer;
  function toast(message) {
    var el = document.getElementById('contact-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'contact-toast';
      el.className = 'contact-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 4500);
  }

  /** Shown when .env has no value yet - tells the developer exactly what to do. */
  function notConfigured(channel) {
    var key = SITE.toUpperCase() + (channel === 'whatsapp' ? '_WHATSAPP_NUMBER' : '_CONTACT_EMAIL');
    toast((channel === 'whatsapp' ? 'WhatsApp' : 'Email') + ' is unavailable. Please contact your preferred centre directly.');
    console.warn('[contact] ' + key + ' is empty in .env');
  }

  /** Open the channel. Returns false if .env is not filled in. */
  function send(channel, templateKey, vars) {
    if (!isConfigured(channel)) { notConfigured(channel); return false; }
    var url = urlFor(channel, templateKey, vars);
    if (channel === 'whatsapp') window.open(url, '_blank', 'noopener');
    else window.location.href = url;
    return true;
  }

  /* ---------- 4. DOM wiring ---------------------------------------------- */

  /** Collect data-var-* attributes of an element into {name: value}. */
  function varsFromDataset(el) {
    var out = {};
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name.indexOf('data-var-') === 0) out[a.name.slice(9).replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = a.value;
    }
    return out;
  }

  /** Collect the current values of a form's fields into {fieldName: value}. */
  function varsFromForm(form) {
    var out = varsFromDataset(form);
    Array.prototype.forEach.call(form.elements, function (f) {
      if (!f.name) return;
      if ((f.type === 'checkbox' || f.type === 'radio') && !f.checked) return;
      var value = f.value;
      if (f.type === 'tel' && f.dataset.countrycode && value.trim() && !/^(\+|00)/.test(value.trim())) {
        var widget = window.intlTelInput?.getInstance?.(f);
        value = widget?.getNumber?.() || value + ' (country code +' + f.dataset.countrycode + ')';
      }
      out[f.name] = out[f.name] ? out[f.name] + ', ' + value : value;
    });
    return out;
  }

  /** Standalone links/buttons:  <a data-contact="whatsapp" data-template="tour"> */
  function wireLink(el) {
    if (el.__wired) return; el.__wired = true; // safe to call Contact.init() again after rendering new HTML
    var channel = el.getAttribute('data-contact');
    var tpl = el.getAttribute('data-template') || 'general';
    if (el.hasAttribute('data-source-contact') && !isConfigured(channel)) return;
    // Real href so right-click / copy-link / open-in-new-tab work too.
    if (isConfigured(channel) && el.tagName === 'A') {
      el.href = urlFor(channel, tpl, varsFromDataset(el));
      if (channel === 'whatsapp') { el.target = '_blank'; el.rel = 'noopener'; }
    }
    el.addEventListener('click', function (e) {
      if (!isConfigured(channel)) { e.preventDefault(); notConfigured(channel); }
      else if (el.tagName !== 'A') { e.preventDefault(); send(channel, tpl, varsFromDataset(el)); }
    });
  }

  /** Forms: validate, then hand over to WhatsApp or email. */
  function wireForm(form) {
    if (form.__wired) return; form.__wired = true;
    var tpl = form.getAttribute('data-template') || 'general';
    var fallback = form.getAttribute('data-default-channel') || 'whatsapp';

    function submitVia(channel) {
      if (!form.reportValidity()) return; // native browser validation (required, type=email...)
      if (send(channel, tpl, varsFromForm(form))) {
        toast(channel === 'whatsapp' ? 'Opening WhatsApp with your message…' : 'Opening your email app…');
      }
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); submitVia(fallback); });
    Array.prototype.forEach.call(form.querySelectorAll('[data-channel]'), function (btn) {
      btn.addEventListener('click', function () { submitVia(btn.getAttribute('data-channel')); });
    });
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact]'), wireLink);
    Array.prototype.forEach.call(document.querySelectorAll('form[data-contact-form]'), wireForm);
  }

  // Public API (handy from the console or other scripts, e.g. Contact.send('whatsapp','general',{}))
  window.Contact = { buildMessage: buildMessage, copyEmail: copyEmail, urlFor: urlFor, send: send, isConfigured: isConfigured, toast: toast, init: init };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
