/**
 * ceosuite/data/services.js  -  content for the five service pages
 * ---------------------------------------------------------------------------
 *   serviced-office.html      →  SERVICES['serviced-office']
 *   co-working.html           →  SERVICES['co-working']
 *   virtual-offices.html      →  SERVICES['virtual-offices']
 *   conference-facilities.html→  SERVICES['conference-facilities']
 *   services.html             →  SERVICES['services']
 *
 * Each HTML page contains only <main data-service="KEY"></main>; the page is
 * drawn by js/pages/service.js from the object below. To add a section, add a
 * field here and render it in service.js.
 *
 * Field guide:
 *   title / heading / intro   hero text
 *   image                     hero background
 *   features[]                the cards right under the hero {icon,title,text,cta}
 *   plans[]                   (meeting rooms only) pricing-style cards
 *   blocks[]                  (business support only) image + bullet list rows
 *   idealFor                  {title, image, items[]} split section
 *   benefits[]                icon + label grid
 *   faq[]                     question prefixes; answers are looked up in data/faq-all.js
 *   locationKey               which services the "Available in" row relates to
 * ---------------------------------------------------------------------------
 */
(function () {
  var U = 'img/uploads/';
  var benefitsOffice = [
    ['2026/04/solar_city-linear.svg', 'City Skyline View'], ['2026/04/solar_bar-chair-broken.svg', 'Outdoor Lounge'],
    ['2026/04/solar_server-broken.svg', 'Colocation Rackspace'], ['2026/04/solar_projector-broken.svg', 'Interactive Screen/Projector'],
    ['2026/04/iconoir_yoga.svg', 'Relaxation Room'], ['2026/04/mage_voicemail.svg', 'Voicemail-to-Email'],
    ['2026/04/hugeicons_floor-plan.svg', 'Fengshui-designed'], ['2026/04/solar_sofa-broken.svg', 'Luxurious Furnishing'],
    ['2026/04/hugeicons_locker-01.svg', 'Personal Lockers'], ['2026/04/iconoir_bathroom.svg', 'Shower Facilities'],
    ['2026/04/streamline-ultimate_office-chair.svg', 'Spacious Common Areas'], ['2026/04/streamline-plump_balloon.svg', 'Professional & Social Events'],
  ].map(function (b) { return { icon: U + b[0], label: b[1] }; });

  var benefitsCowork = [
    ['2026/04/material-symbols-light_wifi.svg', 'High Speed Internet'], ['2026/04/streamline-plump_balloon.svg', 'Professional & Social Events'],
    ['2026/04/solar_sofa-broken.svg', 'Luxurious Furnishing'], ['2026/04/hugeicons_floor-plan.svg', 'Fengshui-designed'],
    ['2026/04/mynaui_cocktail.svg', 'Business Lounge'], ['2026/04/fluent_camera-dome-20-regular.png', 'Secured Work Environment'],
    ['2026/04/solar_printer-outline.svg', 'High-resolution Printing'], ['2026/04/mynaui_coffee.svg', 'Premium Coffee & Tea'],
    ['2026/04/hugeicons_24-hours-clock.svg', '24/7 Access'], ['2026/04/iconoir_bathroom.svg', 'Secretarial & Admin Support'],
    ['2026/04/iconoir_computer.svg', 'IT Infrastructure & Support'], ['2026/04/streamline-plump_clean-broom-wipe.svg', 'Housekeeping'],
  ].map(function (b) { return { icon: U + b[0], label: b[1] }; });

  window.CEO_SERVICES = {

    'serviced-office': {
      title: 'Private Office',
      heading: 'Flexible Premium Offices Across Asia',
      intro: 'Establish your business in Asia’s prime districts with flexible, fully serviced offices. Avoid long-term leases and renovation costs while our professional team manages daily operations so you can focus on growth.',
      image: U + '2026/07/Private-Office-scaled.jpg',
      features: [
        { icon: U + '2026/04/mdi_business-outline.svg', title: 'Flexibility', text: 'Only pay for what you use with lease terms tailored to fit your business needs.', cta: 'Enquire Now' },
        { icon: U + '2026/04/mynaui_support-solid.svg', title: 'Dedicated Support', text: 'Our highly trained team delivers proactive, personalized support to ensure a seamless and productive workplace experience.' },
      ],
      idealFor: { image: U + '2026/07/Ideal-For-scaled.jpeg', items: ['Business corporations and multinationals', 'Representative office & SMEs', 'Flexible project space', 'Short term swing space', 'Risk free new market entry'] },
      benefits: benefitsOffice,
      faq: ['What is a serviced office?', 'Why would I need a serviced office?', 'Are serviced offices better value', 'Why choose CEO SUITE?'],
      enquiry: 'Private Office',
    },

    'co-working': {
      title: 'Coworking Space',
      heading: 'Join Asia’s Vibrant Business Community',
      intro: 'Work alongside passionate professionals in inspiring shared environments. Connect, collaborate, and grow within a dynamic creative community spanning key business hubs across Asia.',
      image: U + '2026/07/Coworking-1.webp',
      features: [
        { icon: U + '2026/04/mdi_business-outline.svg', title: 'Coworking Space', text: 'Share a fully furnished, cost-effective workspace and network with other entrepreneurs.', cta: 'Enquire Now' },
        { icon: U + '2026/04/streamline-ultimate_office-chair.svg', title: 'Dedicated Workstation', text: 'Enjoy your own exclusive workspace inside our coworking office when you reserve a desk for one month or longer.' },
      ],
      idealFor: { image: U + '2026/07/Ideal-For.webp', items: ['Individuals and freelancers', 'Innovative start-ups', 'Business networking', 'Vibrant community event space'] },
      benefits: benefitsCowork,
      faq: ['What is a coworking space', 'Do I need a coworking space', 'What are the differences between standard coworking'],
      enquiry: 'Coworking',
    },

    'virtual-offices': {
      title: 'Virtual Office',
      heading: 'Prestigious Regional Address, Total Mobility',
      intro: 'Build a professional image with a prime CBD address without physical office costs. Access expert call handling, company registration, and meeting rooms to seamlessly expand your business across Asia.',
      image: U + '2026/07/Virtual-Office-scaled.jpg',
      features: [
        { icon: U + '2026/04/ci_mail.svg', title: 'Mail Starter', text: 'Virtual business address with professional mail handling and notifications.', cta: 'Enquire Now' },
        { icon: U + '2026/04/hugeicons_telephone.svg', title: 'Telephone Starter', text: 'Dedicated business phone number with bilingual answering and voicemail.' },
        { icon: U + '2026/04/streamline-ultimate_office-employee.svg', title: 'Virtual Office', text: 'Premium virtual office with business address, mail, and phone services.' },
        { icon: U + '2026/04/Frame-9.svg', title: 'International Virtual Office', text: 'Multi-city virtual offices enabling fast, flexible business expansion across Asia.' },
      ],
      idealFor: { image: U + '2026/07/Ideal-For-1-scaled.jpeg', items: ['Entrepreneurs working from home', 'SMEs with a regional presence', 'Business travelers', 'Company registration address', 'Start-ups with a limited budget'] },
      faq: ['What is a virtual office?', 'Why would I need a virtual office?', 'Can I upgrade my virtual office'],
      enquiry: 'Virtual Office',
    },

    'conference-facilities': {
      title: 'Meeting & Event',
      heading: 'State-of-the-Art Spaces for Every Event',
      intro: 'Host impactful meetings and events in Asia’s top business districts. Our fully equipped venues and dedicated support staff ensure seamless presentations, conferences, and corporate gatherings.',
      image: U + '2026/07/Meeting-Rooms-1.webp',
      features: [
        { icon: U + '2026/04/iconamoon_location-1.svg', title: 'Accessible Locations', text: 'All our business centers are easily accessible inside Asia’s top Central Business Districts.' },
        { icon: U + '2026/04/bx_party-1.svg', title: 'Custom Events', text: 'We can also host events such as cocktail parties, product launches, small press conferences and company orientations.' },
        { icon: U + '2026/04/mdi_food-outline-1.svg', title: 'Catering Options', text: 'Make your refreshment breaks count with a range of menus for breakfast, lunch, afternoon tea, and light snacks.' },
        { icon: U + '2026/04/ri_service-line-1.svg', title: 'Supplementary Services', text: 'Whether it’s a press conference, product launch or cocktail party, our professional staff can manage your event or provide administrative support for a low cost.' },
      ],
      plansTitle: 'Choose the Perfect Meeting Plan',
      plans: [
        { title: 'Small Meeting Rooms', price: 'From $100 / per hour', size: '4-6 people', image: U + '2026/06/Rectangle-264.png', points: ['Ideal for small, informal meetings or interviews.', 'Booked by the hour'] },
        { title: 'Board Rooms', size: '10-12 people', image: U + '2026/07/Board-Rooms.webp', points: ['Ideal for executive meetings and client presentations.'] },
        { title: 'Conference Rooms', size: '20-30 people', image: U + '2026/07/Conference-Rooms-scaled.jpg', points: ['Ideal for seminars, presentations, and conferences.'] },
        { title: 'Video Conferencing', size: 'Site-to-site, Multi-site', image: U + '2026/06/Rectangle-264-1.png', points: ['Cost-effective solution for long-distance meetings.', 'Multiple connections and locations'] },
      ],
      idealFor: { image: U + '2026/07/Idal-For-scaled.jpeg', items: ['Business meetings', 'Corporate trainings', 'Business travelers', 'Home office users', 'Training venue'] },
      benefits: benefitsOffice.slice(0, 11),
      faq: ['How can I book a venue?', 'Can I get access to the venue early', 'Does CEO SUITE rent out presentation', 'Do you provide technical assistance', 'Does CEO SUITE provide catering', 'Is wired/wireless internet', 'Are you able to provide staff', 'Can my event go beyond', 'Can we bring in our own food'],
      enquiry: 'Meetings & Events',
      bookLink: 'book-a-meeting-room.html',
    },

    'services': {
      title: 'Business Support',
      heading: 'All You Need for Business Success',
      intro: 'Save time and reduce overhead with on-demand business concierge services. From company registration to translation, our professional team handles your administrative tasks so you can scale efficiently.',
      image: U + '2026/07/Business-Support-1-scaled.jpg',
      blocksTitle: 'Available Services',
      blocks: [
        { title: 'Business Concierge', image: U + '2026/07/Business-Concierge-scaled.jpg', items: ['Travel arrangements', 'Administrative secretarial support', 'Translation services', 'Multi-lingual telephone answering support', 'Database management'] },
        { title: 'Technical & IT Support', image: U + '2026/04/7d95cf355f3957dedefda0a41c77e308c9944b9d-scaled.jpg', items: ['Network set-up and support', 'Data back-up and recovery', 'End user support', 'Domain registration', 'Web design and hosting'] },
        { title: 'Professional Services', image: U + '2026/07/Professional-Services-scaled.jpg', items: ['Company registration', 'Accounting', 'Payroll management', 'Tax consultation', 'HR & Recruitment'] },
        { title: 'Other Services', image: U + '2026/07/Other-Services-scaled.jpg', items: ['Start-up assistance', 'Market research', 'Relocation service', 'Interior design project management', 'Seminar organization'] },
      ],
      idealFor: { image: U + '2026/08/Ideal-For-2-scaled.jpg', items: ['Business corporations and multinationals', 'Representative office & SMEs', 'Flexible project space', 'Short term swing space', 'Risk free new market entry'] },
      faq: ['Why choose CEO SUITE?', 'What is a serviced office?'],
      enquiry: 'Business Support',
    },
  };
})();
