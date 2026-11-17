/**
 * ceosuite/data/home.js  -  content blocks of the home page (index.html).
 * Image paths are relative to the ceosuite/ folder.
 */
window.CEO_HOME = {
  heroTitle: 'Asia’s Premium Serviced Offices for Rent',

  /* Background slideshow (cross-fades every 5s) */
  heroSlides: [
    'img/uploads/2026/10/1-Lujiazui-Finance-Plaza-China-scaled.jpg',
    'img/uploads/2026/10/2-K11-Victoria-Dockside-Hong-Kong-scaled.jpg',
    'img/uploads/2026/10/10-Centennial-Tower-Singapore-scaled.jpg',
    'img/uploads/2026/10/13-K11-Victoria-Dockside-Hong-Kong-scaled.jpg',
    'img/uploads/2026/10/9-Lujiazui-Finance-Plaza-China-scaled.jpg',
    'img/uploads/2026/10/12-Centennial-Tower-Singapore-scaled.jpg',
  ],

  stats: [
    { value: '30', label: 'Years in business' },
    { value: '12', label: 'Cities' },
    { value: '100,000+', label: 'Businesses served' },
  ],

  /* The four big image cards ("From SGD 800/mo" prices are Singapore starting prices) */
  serviceCards: [
    { title: 'Private Offices', price: 'From SGD 800/mo', href: 'serviced-office.html', image: 'img/uploads/2026/07/Private-Office-1.webp' },
    { title: 'Meetings & Events', price: 'From SGD 100/hr', href: 'conference-facilities.html', image: 'img/uploads/2026/07/Meeting-Rooms.webp' },
    { title: 'Virtual Offices', price: 'From SGD 54/mo', href: 'virtual-offices.html', image: 'img/uploads/2026/07/Virtual-Office-2.webp' },
    { title: 'Coworking', price: 'From SGD 75/day', href: 'co-working.html', image: 'img/uploads/2026/07/Coworking-scaled-e1786415885172.jpeg' },
  ],

  support: {
    image: 'img/uploads/2026/10/Clipboard-October-30-2026-12_17-PM-scaled.webp',
    title: 'Offices with On-Site Support',
    subtitle: 'Integrated Business & Workplace Solutions in Asia',
    text: [
      'CEO SUITE is a premium workspace and business solutions provider with nearly 30 years of experience supporting multinational companies across Asia.',
      'Trusted by global enterprises, we deliver high-end offices, professional services, and local expertise in prime business locations.',
    ],
    cta: { label: 'Discover the CEO SUITE Advantage', href: 'office-services.html' },
  },

  /* 3D virtual tours (Matterport). `id` is the `m=` value of the share link. */
  tours: [
    { label: 'Singapore – Centennial Tower', id: 'e3bMGyTM2Qo' },
    { label: 'China – Shanghai Lujiazui Finance Plaza', id: 'HbrPBka8Spz' },
    { label: 'Hong Kong – K11 Atelier Victoria Dockside', id: 'c6FjXuJ8DSp' },
  ],

  clientLogos: [
    'img/uploads/2026/04/Frame-1000015046.png', 'img/uploads/2026/04/Frame-1000015047.png',
    'img/uploads/2026/04/Frame-1000015048.png', 'img/uploads/2026/04/Frame-1000015049.png',
    'img/uploads/2026/04/Frame-1000015050.png', 'img/uploads/2026/08/Frame-1000015051.png',
  ],

  testimonials: [
    { quote: 'Everyone knows this prime location well, and CEO SUITE’s outstanding team consistently goes the extra mile, delivering attentive, high-quality service that truly feels like home.', name: 'Percy Chin', role: 'Managing Director, Warner Bros', logo: 'img/uploads/2026/04/a6478a37c9e17db2f1320949cb18506f197bfbc9.png' },
    { quote: 'When we faced challenges renewing our practice license, your team handled every detail with care, resulting in the successful approval of our work and residence permits.', name: 'John Eldred', role: 'Keller and Hackmann LLP', logo: 'img/uploads/2026/04/Frame-1000015129-1.png' },
    { quote: 'CEO SUITE provides a supportive environment that allows us to focus on our work, with a prime location and dedicated staff that strengthen our clients’ confidence.', name: 'Choi Jong Kyoo', role: 'Chief Representative, POSCO Steel', logo: 'img/uploads/2026/04/Frame-1000015129-2.png' },
    { quote: 'CEO SUITE facilities are great, and access to all our market entry is a short walk away.', name: 'Peter Knox', role: 'Country Managing Partner, Ernst & Young' },
    { quote: 'On behalf of the Embassy of Ecuador, I sincerely thank CEO SUITE’s management and staff for their professionalism and support in establishing our Embassy in Indonesia. CEO SUITE comes highly recommended.', name: 'Alfonso Lopez Araujo', role: 'Ambassador of Ecuador in Indonesia' },
    { quote: 'CEO SUITE is an ideal start-up point for new-to-market companies and service organizations. I strongly recommend CEO SUITE.', name: 'James Castle', role: 'The Castle Group President' },
  ],
};
