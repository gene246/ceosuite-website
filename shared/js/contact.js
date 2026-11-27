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
 *   ceosuite/document-template/*.txt and workwise/document-template/*.txt.
 *   Each purpose has an email and WhatsApp file. data/contact-templates.js maps
 *   existing template keys to filenames. Fresh wording is fetched on page load.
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
 * TEMPLATE SYNTAX (see each document-template/README.md)
 * ---------------------------------------------------------------------------
 *   Email starts with Subject: followed by a blank line and the message.
 *   {name} is replaced by a form field / data-var-name value.
 *   Lines with only empty placeholders are omitted. Single newlines join
 *   sentences into paragraphs; labeled detail rows retain their line breaks.
 *   Blank lines separate paragraphs.
 *   WhatsApp values are bold; formatted email HTML is available for copying.
 *   Await Contact.ready or Contact.loadTemplate() before synchronous rendering.
 * ===========================================================================
 */
(function () {
  'use strict';

  var SITE = document.documentElement.getAttribute('data-site'); // 'ceosuite' | 'workwise'
  var whatsAppMarkets, currentLocale;
  var TEMPLATE_FILES = window.CONTACT_TEMPLATE_FILES || {};
  var TEMPLATE_BASE = window.CONTACT_TEMPLATE_BASE;
  var TEMPLATES = {};
  var pendingTemplates = new Map();

  /** Fetch editable wording once per page; failed loads can be retried. */
  function loadTemplate(templateKey, channel) {
    const key = Object.hasOwn(TEMPLATE_FILES, templateKey) ? templateKey : 'general';
    if (channel !== 'email' && channel !== 'whatsapp') return Promise.reject(new Error('Unknown contact channel'));
    if (TEMPLATES[key]?.[channel]) return Promise.resolve(TEMPLATES[key][channel]);
    const id = key + ':' + channel;
    if (pendingTemplates.has(id)) return pendingTemplates.get(id);
    const task = (async () => {
      if (!TEMPLATE_BASE || !TEMPLATE_FILES[key]) throw new Error('Missing template configuration');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(new URL(TEMPLATE_FILES[key] + '-' + channel + '.txt', TEMPLATE_BASE), {
          cache: 'no-store', signal: controller.signal
        });
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Template unavailable');
        const text = (await response.text()).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
        if (!text) throw new Error('Empty template');
        let entry = {body:text};
        if (channel === 'email') {
          const match = text.match(/^Subject:[ \t]*([^\n]+)\n\s*\n([\s\S]+)$/);
          if (!match) throw new Error('Email template needs a Subject line and message');
          entry = {subject:match[1].trim(),body:match[2].trim()};
        }
        (TEMPLATES[key] ||= {})[channel] = entry;
        return entry;
      } finally {
        clearTimeout(timeout);
      }
    })();
    pendingTemplates.set(id, task);
    task.finally(() => pendingTemplates.delete(id)).catch(() => {});
    return task;
  }
  // Preload both channels so normal handoffs stay within the user's click.
  var ready = Promise.allSettled(Object.keys(TEMPLATE_FILES).flatMap(key =>
    ['email','whatsapp'].map(channel => loadTemplate(key,channel))
  ));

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
    return String(str).split(/\n\s*\n/).map(function (paragraph) {
      return paragraph.split('\n').map(function (line) { return { ...fill(line, vars), source: line }; })
        .filter(function (r) { return !r.allEmpty; })
        .reduce(function (text, r, index, rows) {
          const isDetail = line => /^[A-Za-z][A-Za-z ()/]*:\s*\{\w+\}/.test(line.trim());
          return text + (index ? (isDetail(r.source) || isDetail(rows[index - 1].source) ? '\n' : ' ') : '') + r.text;
        }, '').trim();
    }).filter(Boolean).join('\n\n');
  }

  /** Public: build {subject, body} for a template key + values. */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }


  function buildMessage(templateKey, vars, channel = 'email') {
    vars = Object.fromEntries(Object.entries(vars || {}).map(([key,value]) => [key,value == null ? '' : String(value).trim()]));
    vars.fullName = vars.name || vars.fullName || [vars.firstName, vars.lastName].filter(Boolean).join(' ');
    vars.state = vars.state || vars.cityChoice;
    vars.area = [...new Set([vars.cityChoice,vars.country].filter(Boolean))].join(', ');
    vars.interests = [...new Set([vars.interest,vars.service,vars.space].filter(Boolean))].join(', ');
    vars.dates = vars.dates || vars.date;
    vars.timeRange = vars.timeRange || vars.time;
    const key = Object.hasOwn(TEMPLATE_FILES, templateKey) ? templateKey : 'general';
    var tpl = TEMPLATES[key]?.[channel];
    if (!tpl) throw new Error('Message template is not loaded');
    function render(format) {
      const values = {};
      for (const [key, value] of Object.entries(vars)) {
        const text = value == null ? '' : String(value).trim();
        values[key] = !text ? '' : format === 'html' ? '<strong>' + escapeHtml(text) + '</strong>' : format === 'whatsapp' ? '*' + text + '*' : text;
      }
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
      await loadTemplate(templateKey, 'email');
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

  function whatsappUrl(text, recipient) {
    return recipient ? 'https://wa.me/' + recipient + (text ? '?text=' + encodeURIComponent(text) : '') : '';
  }
  function mailtoUrl(subject, body, recipient) {
    // mailto: wants CRLF line breaks inside the body.
    return 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
  }

  /** Is this channel configured in .env? */
  function recipientFor(channel, vars) {
    const env=window.__ENV__?.[SITE]?.[channel];
    const override=window.CMSContactFor?.(vars)?.[channel];
    if(channel!=='whatsapp') return override||env;
    const main=window.CMS_PUBLISHED?.contact?.main?.whatsapp;
    if(override||main) return override||main;
    const country=vars?.country==='Korea'?'South Korea':vars?.country;
    const market=whatsAppMarkets?.regions.find(region=>region.name===country);
    const active=whatsAppMarkets?.locales[market?.defaultLocale||currentLocale];
    const primary=whatsAppMarkets?.locales[whatsAppMarkets.defaultLocale];
    const regional=active?.channels.find(channel=>channel.icon==='whatsapp')?.href?.match(/^https:\/\/wa\.me\/(\d+)\/?$/)?.[1];
    // Keep the published contact for other markets. The brand setting controls its home market.
    return active?.region!==primary?.region&&regional ? regional : env||regional;
  }

  function whatsAppLink() {
    return whatsappUrl('',recipientFor('whatsapp'));
  }

  function updateWhatsAppShortcuts() {
    const href=whatsAppLink();
    for(const link of document.querySelectorAll('a.workspace-whatsapp')) {
      link.hidden=!href;
      if(href) link.href=href;
      else link.removeAttribute('href');
    }
  }

  function configureWhatsApp(config,locale) {
    whatsAppMarkets=config;
    currentLocale=locale;
  }
  function isConfigured(channel, vars) { return !!recipientFor(channel, vars); }

  /** Build the final URL for a channel + template + values. */
  function urlFor(channel, templateKey, vars) {
    var msg = buildMessage(templateKey, vars || {}, channel);
    var recipient = recipientFor(channel, vars);
    return channel === 'whatsapp' ? whatsappUrl(msg.body, recipient) : mailtoUrl(msg.subject, msg.body, recipient);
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

  /** Load the template and open a draft; never send a message automatically. */
  async function send(channel, templateKey, vars) {
    if (!isConfigured(channel, vars)) { notConfigured(channel); return false; }
    const key = Object.hasOwn(TEMPLATE_FILES, templateKey) ? templateKey : 'general';
    let draftWindow = null;
    const needsLoad = !TEMPLATES[key]?.[channel];
    if (needsLoad && channel === 'whatsapp') {
      // Reserve a tab during the click so a slow fetch does not trigger popup blocking.
      draftWindow = window.open('about:blank', '_blank');
      if (draftWindow) draftWindow.opener = null;
    }
    try {
      if (needsLoad) await loadTemplate(key, channel);
      const url = urlFor(channel, key, vars);
      if (channel === 'whatsapp') {
        if (needsLoad) {
          if (!draftWindow || draftWindow.closed) {
            toast('Your message is ready. Please select WhatsApp again to open it.');
            return false;
          }
          draftWindow.location.href = url;
        } else window.open(url, '_blank', 'noopener');
      } else window.location.href = url;
      return true;
    } catch (_) {
      draftWindow?.close();
      toast('Your message could not be loaded. Please try again.');
      return false;
    }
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
    if (el.__wired) return; el.__wired = true;
    var channel = el.getAttribute('data-contact');
    var tpl = el.getAttribute('data-template') || 'general';
    if (el.hasAttribute('data-source-contact') && !isConfigured(channel)) return;
    let loaded = false;
    if (isConfigured(channel)) {
      el.setAttribute('aria-busy','true');
      if (el.tagName === 'A') el.removeAttribute('href');
      loadTemplate(tpl,channel).then(() => {
        loaded = true;
        if (el.tagName === 'A') {
          el.href = urlFor(channel,tpl,varsFromDataset(el));
          if (channel === 'whatsapp') {el.target='_blank';el.rel='noopener';}
        }
      }).catch(() => {}).finally(() => el.removeAttribute('aria-busy'));
    }
    el.addEventListener('click', function (e) {
      if (!isConfigured(channel)) {e.preventDefault();notConfigured(channel);}
      else if (el.tagName !== 'A' || !loaded) {
        e.preventDefault();
        send(channel,tpl,varsFromDataset(el));
      } else el.href = urlFor(channel,tpl,varsFromDataset(el));
    });
  }

  /** Forms: validate, then hand over to WhatsApp or email. */
  function wireForm(form) {
    if (form.__wired) return; form.__wired = true;
    var tpl = form.getAttribute('data-template') || 'general';
    var fallback = form.getAttribute('data-default-channel') || 'whatsapp';

    async function submitVia(channel) {
      if (!form.reportValidity()) return; // native browser validation (required, type=email...)
      if (await send(channel, tpl, varsFromForm(form))) {
        toast(channel === 'whatsapp' ? 'Opening WhatsApp with your message…' : 'Opening your email app…');
      }
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); submitVia(fallback); });
    Array.prototype.forEach.call(form.querySelectorAll('[data-channel]'), function (btn) {
      btn.addEventListener('click', function () { submitVia(btn.getAttribute('data-channel')); });
    });
  }

  function init() {
    updateWhatsAppShortcuts();
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact]'), wireLink);
    Array.prototype.forEach.call(document.querySelectorAll('form[data-contact-form]'), wireForm);
  }

  // Public API (handy from the console or other scripts, e.g. Contact.send('whatsapp','general',{}))
  window.Contact = { ready: ready, loadTemplate: loadTemplate, buildMessage: buildMessage, copyEmail: copyEmail, urlFor: urlFor, send: send, isConfigured: isConfigured, toast: toast, init: init, whatsAppLink, configureWhatsApp, updateWhatsAppShortcuts };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
