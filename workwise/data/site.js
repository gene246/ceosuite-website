/**
 * workwise/data/site.js  -  global brand info used by the header and footer.
 *
 * NOTE: `phone` / `emailDisplay` are only DISPLAYED on the Get in Touch page.
 * The WhatsApp number and email that power the contact buttons are in `.env`
 * (WORKWISE_WHATSAPP_NUMBER / WORKWISE_CONTACT_EMAIL).
 */
window.WW_SITE = {
  name: 'Work Wise',
  logoWhite: 'img/uploads/sites/2/2026/06/Work-Wise-White-1.svg',
  logoBlue: 'img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg',
  tagline: 'Flexible workspaces in Central Hong Kong, by CEO SUITE.',
  phone: '+852 6795 3268',
  phoneHref: 'tel:+85267953268',
  emailDisplay: 'sales@hk.ceosuite.com',
  social: {
    linkedin: 'https://www.linkedin.com/company/ceo-suite',
    instagram: 'https://www.instagram.com/ceosuite/',
    facebook: 'https://www.facebook.com/ceosuitegroup/',
  },
  parentSite: '../ceosuite/',
};
