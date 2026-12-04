/**
 * workwise/data/site.js  -  global brand info used by the header and footer.
 *
 * NOTE: `phone` / `emailDisplay` are only DISPLAYED on the Get in Touch page.
 * The WhatsApp number and email that power the contact buttons are in `.env`
 * (WORKWISE_WHATSAPP_NUMBER / WORKWISE_CONTACT_EMAIL).
 */
window.WW_SITE = {
  name: 'XYZ',
  logoWhite: 'img/uploads/sites/2/2026/06/Work-Wise-White-1.svg',
  logoBlue: 'img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg',
  tagline: 'Flexible workspaces in Central Hong Kong, by ABC.',
  phone: '+65 80837723',
  phoneHref: 'tel:+6580837723',
  emailDisplay: 'taneuzin.developer.01@gmail.com',
  social: {
    linkedin: 'https://www.linkedin.com/company/ceo-suite',
    instagram: 'https://www.instagram.com/ceosuite/',
    facebook: 'https://www.facebook.com/ceosuitegroup/',
  },
  parentSite: '../ceosuite/',
};
