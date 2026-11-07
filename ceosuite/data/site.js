/**
 * ceosuite/data/site.js  -  global brand info used by the header, footer and
 * several pages. Edit here, not in the HTML.
 *
 * NOTE: `phone` is only DISPLAYED (header/footer, tel: link). The WhatsApp
 * number and email that power the contact buttons live in the root `.env`.
 */
window.CEO_SITE = {
  name: 'CEO SUITE',
  tagline: 'First choice for global workplace',
  phone: '+65 9182 9667',
  phoneHref: 'tel:+6591829667',
  logo: 'img/uploads/2026/10/Group-11.svg',

  social: {
    facebook: 'https://www.facebook.com/ceosuitegroup/',
    instagram: 'https://www.instagram.com/ceosuite/',
    linkedin: 'https://www.linkedin.com/company/ceo-suite',
  },

  /** Used by the "Location" mega-menu, the footer and every location filter. */
  regions: [
    { country: 'Singapore', cities: ['Singapore'] },
    { country: 'Hong Kong', cities: ['Hong Kong'] },
    { country: 'Korea', cities: ['Seoul'] },
    { country: 'Malaysia', cities: ['Kuala Lumpur'] },
    { country: 'Indonesia', cities: ['Jakarta'] },
    { country: 'Philippines', cities: ['Manila'] },
    { country: 'Thailand', cities: ['Bangkok'] },
    { country: 'Vietnam', cities: ['Hanoi', 'Ho Chi Minh City'] },
    { country: 'China', cities: ['Beijing', 'Shanghai', 'Hangzhou'] },
  ],

  /** The five services - drives chips, nav, "Available in" blocks. */
  services: [
    { key: 'private-offices', label: 'Private Offices', href: 'serviced-office.html' },
    { key: 'virtual-offices', label: 'Virtual Offices', href: 'virtual-offices.html' },
    { key: 'coworking', label: 'Coworking', href: 'co-working.html' },
    { key: 'meetings', label: 'Meetings & Events', href: 'conference-facilities.html' },
    { key: 'business-support', label: 'Business Support', href: 'services.html' },
  ],
};
