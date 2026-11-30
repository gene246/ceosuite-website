// Building prices entered once in one currency and converted for every language
// edition when staff publish. Each converted figure is rounded to three
// significant figures so exchange-rate noise does not show as odd prices.

export const priceModes = ['auto','manual'];

export function roundPrice(value) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Number(value.toPrecision(3));
}

export function formatPrice(currency, amount) {
  return currency + ' ' + new Intl.NumberFormat('en', {maximumFractionDigits: amount < 100 ? 2 : 0}).format(amount);
}

const serviceNames = text => String(text || '').split('\n').map(line => line.split('|')[0].trim()).filter(Boolean);

export function priceLines(names, currency, amounts) {
  return names.map((name, i) => name + ' | ' + formatPrice(currency, amounts[i])).join('\n');
}

// rates: units of each currency per one US dollar, e.g. {USD:1,SGD:1.34}.
export function convert(amount, from, to, rates) {
  if (from === to) return amount;
  if (!rates?.[from] || !rates?.[to]) return null;
  return roundPrice(amount / rates[from] * rates[to]);
}

// Rewrites the price column of every auto-priced office for each edition's
// country currency. Editions whose currency has no rate keep their last price.
export function convertOfficePrices(content, marketCurrency, rates) {
  if (!rates) return content;
  const offices = {...content.offices};
  for (const [id, office] of Object.entries(offices)) {
    const pricing = office.pricing;
    if (!pricing || pricing.mode !== 'auto' || !office.services) continue;
    const next = {...office, services: priceLines(serviceNames(office.services), pricing.currency, pricing.amounts)};
    if (office.translations) {
      next.translations = Object.fromEntries(Object.entries(office.translations).map(([locale, copy]) => {
        const currency = marketCurrency(locale);
        const names = serviceNames(copy.services);
        if (!currency || names.length !== pricing.amounts.length) return [locale, copy];
        const amounts = pricing.amounts.map(amount => convert(amount, pricing.currency, currency, rates));
        if (amounts.some(amount => amount === null)) return [locale, copy];
        return [locale, {...copy, services: priceLines(names, currency, amounts)}];
      }));
    }
    offices[id] = next;
  }
  return {...content, offices};
}
