/**
 * workwise/data/locations.js  -  Work Wise locations (Hong Kong)
 * ---------------------------------------------------------------------------
 * locations.html lists these; location.html?slug=<slug> shows one.
 * Image paths are relative to the workwise/ folder.
 * ---------------------------------------------------------------------------
 */
(function () {
  var U = 'img/uploads/sites/2/2026/';
  var perk = function (icon, label) { return { icon: U + '06/' + icon, label: label }; };

  window.WW_LOCATIONS = [
    {
      slug: 'nan-fung-tower',
      name: 'Nan Fung Tower',
      city: 'Hong Kong',
      address: '88 Connaught Road Central, Hong Kong',
      status: 'Opening in October 2026.',
      cardImage: U + '07/3-Nan-Fung-683x1024.jpg',
      heroImage: U + '07/2-scaled.webp',
      description: '',
      phone: '+852 6795 3268',
      email: 'sales@hk.ceosuite.com',
      perks: [
        perk('workplace_18071108-1-1.svg', 'Private Offices'), perk('desk_10549675-3-2.svg', 'Quiet Focus Pods'),
        perk('lounge_15442202-2.svg', 'Lounge & Breakout Area'), perk('wifi_2859724-1.svg', 'Enterprise-Grade Wi-Fi'),
        perk('boardroom_18091909-1-1.svg', 'Meeting Rooms'), perk('technical-support_11552094-1.svg', 'IT Support'),
        perk('shipping_16782252-1-1.svg', 'Mail Handling & Courier Management'), perk('locker_869114-1.svg', 'Locker Storage'),
        perk('coffee-cup_881497-1.svg', 'Unlimited Coffee'),
      ],
      solutions: [
        { title: 'Private offices', text: 'Your own four walls of focus. No distraction, just you and the grind.', image: U + '06/2-next-slide-1.webp', cta: true },
        { title: 'Meeting Rooms', text: 'Where ideas collide, deals get sealed, and collabs actually click.', image: U + '06/How-To-2-scaled.webp' },
        { title: 'Virtual Offices', text: 'A large business address without the commute. Flex work made easy.', image: U + '07/Virtual-Office-1-scaled.webp', cta: true },
        { title: 'Coworking', text: 'A working environment with the right kind of ambient energy.', image: U + '06/How-to-scaled.webp' },
      ],
      locationLine: 'Nan Fung Tower, 88 Connaught Road Central, Hong Kong',
      hours: 'Mon-Fri | 8:30am – 5:30pm',
      access: ['Sheung Wan Station – approx. 3 min walk'],
    },
    {
      slug: 'chinachem-tower',
      name: 'Chinachem Tower',
      city: 'Hong Kong',
      address: 'No 34-37 Connaught Rd Central, Hong Kong',
      status: '',
      cardImage: U + '07/2-Chinachem.png',
      heroImage: U + '06/1-Chinachem-Tower-scaled.jpg',
      description: 'Prime Central CBD spot, hop off Central MTR or Hong Kong Station and you’re here. Smooth transport, steady crowd flow, and all the business, shopping, and food spots you’d want nearby.',
      phone: '+852 3166 6160 / 6795 3268',
      email: 'sales@hk.ceosuite.com',
      perks: [
        perk('workplace_18071108-1-1.svg', 'Private Offices'), perk('desk_10549675-3-2.svg', 'Quiet Focus Pods'),
        perk('lounge_15442202-2.svg', 'Lounge & Breakout Area'), perk('wifi_2859724-1.svg', 'Enterprise-Grade Wi-Fi'),
        perk('boardroom_18091909-1-1.svg', 'Meeting Rooms'), perk('man_13768511-1.svg', 'Broadcast Studio'),
        perk('technical-support_11552094-1.svg', 'IT Support'), perk('shipping_16782252-1-1.svg', 'Mail Handling & Courier Management'),
        perk('locker_869114-1.svg', 'Locker Storage'), perk('coffee-cup_881497-1.svg', 'Unlimited Coffee'),
      ],
      solutions: [
        { title: 'Private offices', text: 'Your own four walls of focus. No distraction, just you and the grind.', image: U + '06/Private-Office-scaled.jpeg', cta: true },
        { title: 'Meeting Rooms', text: 'Where ideas collide, deals get sealed, and collabs actually click.', image: U + '06/Meeting-Room-scaled.jpeg' },
        { title: 'Virtual Offices', text: 'A large business address without the commute. Flex work made easy.', image: U + '06/Virtual-Office-scaled.webp', cta: true },
        { title: 'Broadcast Studio', text: 'Lights, mic, action! Your content goes pro from here.', image: U + '06/Broadcast-Studio-scaled.jpeg' },
      ],
      locationLine: 'Chinachem Tower, No 30-34 Connaught Rd Central, Hong Kong',
      hours: 'Mon-Fri | 9:00am – 6:00pm',
      access: ['Central Station – approx 2-3 minute walk', 'Hong Kong Station – approx 2-6 minute walk'],
    },
  ];
})();
