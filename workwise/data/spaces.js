/**
 * workwise/data/spaces.js  -  the four workspace products
 * ---------------------------------------------------------------------------
 *   coworking.html        →  WW_SPACES.coworking
 *   private-offices.html  →  WW_SPACES['private-offices']
 *   meeting-room.html     →  WW_SPACES['meeting-room']
 *   virtual-office.html   →  WW_SPACES['virtual-office']
 *
 * Each page is just <main data-space="KEY"> and js/pages/space.js draws it:
 *   hero (images + tagline + prices) → inclusions → "why choose" cards
 *   → "how to get started" steps → call-to-action.
 * Edit wording / prices / images HERE.
 *
 * Fields:  title, tagline, description, images[] (1-2 hero photos),
 *          prices[] {label, value}, priceNote, inclusions[], reasons[], steps[], howImage
 * ---------------------------------------------------------------------------
 */
(function () {
  var U = 'img/uploads/sites/2/2026/';
  var inc = function (icon, label) { return { icon: U + '06/' + icon, label: label }; };
  var why = function (icon, title, text) { return { icon: U + '06/' + icon, title: title, text: text }; };

  window.WW_SPACES = {

    coworking: {
      title: 'Coworking',
      tagline: 'A real desk. A real chair. Real WIFI.',
      description: 'A dedicated seat in a working environment, not a café table you guilt yourself into leaving after two hours. Good for freelancers, remote workers, and anyone whose home office has become a problem.',
      images: [U + '06/1-2-scaled.webp', U + '06/2-next-slide-scaled.webp'],
      prices: [{ label: 'Starting from', value: 'HKD 39/HR' }],
      inclusions: [
        inc('desk_10549675-3-1.svg', 'Hot Desk in Shared Workspace'), inc('wifi_2859724-1.svg', 'Business Grade Wi-Fi'),
        inc('lounge_15442202-1-1.svg', 'Access to common areas & lounge'), inc('coffee-cup_881497-1.svg', 'Unlimited Coffee'),
        inc('wifi_6622561-1.svg', 'Print, Scan & Copy'), inc('social-network_6487987-2.svg', 'Network Opportunity'),
      ],
      whyTitle: 'Why Choose Coworking',
      reasons: [
        why('Pay-1.svg', 'No commitment required', 'Pay for the days you actually need. No monthly contracts, no wasted desk on the Fridays you work from home.'),
        why('Work.svg', 'Built for getting things done', 'Ergonomic chairs, strong Wi-Fi, power at every seat. The basics are handled so you can focus on your actual work.'),
        why('Team.svg', 'People, but not too many', 'A working environment with the right kind of ambient energy, enough to keep you from falling asleep, not so much it’s a distraction.'),
      ],
      steps: [
        { title: 'Step Inside', text: 'Take a quick tour. See the space, feel the vibe, decide if this is where your best work happens.' },
        { title: 'Pick your Spot', text: 'Choose the office that fits your team. No cookie-cutter layouts, just options that actually make sense.' },
      ],
      howImage: U + '06/How-to-scaled.webp',
    },

    'private-offices': {
      title: 'Private Offices',
      tagline: 'Your name on the door. Your rules inside.',
      description: 'A fully enclosed, lockable office that’s yours, not borrowed from whoever showed up first. Ideal for teams who need to think without ambient noise or overhearing someone’s 10am standup.',
      images: [U + '07/Private-Office.webp'],
      prices: [{ label: 'Starting from · Day Pass', value: 'HKD 185/HR' }, { label: 'Long-term', value: 'HKD 5,000/M' }],
      priceNote: '*Better rates are available for long-term leases. Please contact us to learn more about our long-term leasing packages and pricing.',
      inclusions: [
        inc('workplace_18071108-1.svg', 'Dedicated Lockable Space'), inc('Workwise_door_4748859_20260512.svg', '24/7 Access'),
        inc('Workwise_home_2936963_20260512-1.svg', 'Your Own Address'), inc('Workwise_wifi_2859724_20260512-1.svg', 'High Speed Internet'),
        inc('desk_10549675-3-1.svg', 'Furnished & Move-in Ready'), inc('boardroom_18091909-1.svg', 'Meeting Room Credits'),
      ],
      whyTitle: 'Why Choose Private Office',
      reasons: [
        why('Room.svg', 'You own the room', 'No booking required. No showing up to find someone already in your spot. It’s your space every day, not just when you’re lucky.'),
        why('Silent.svg', 'Noise stays out', 'Proper walls. Proper door. Client calls don’t require finding a quiet corner. The room is the quiet corner.'),
        why('Team.svg', 'Scales with your team', 'Offices are available from solo setups to team rooms. You’re not locked into a floor plan that stopped making sense six months ago.'),
      ],
      steps: [
        { title: 'Step Inside', text: 'Take a quick tour. See the space, feel the vibe, decide if this is where your best work happens.' },
        { title: 'Pick your Spot', text: 'Choose the office that fits your team. No cookie-cutter layouts, just options that actually make sense.' },
        { title: 'Move in, Get Going', text: 'We’ll have it ready. You bring your ideas, we’ll handle the boring setup.' },
      ],
      howImage: U + '06/How-to-1-scaled.webp',
    },

    'meeting-room': {
      title: 'Meeting Room',
      tagline: 'For when a video call just won’t do it.',
      description: 'A proper room for client meetings, pitches, and the conversations you’d rather not have in public. Bookable by the hour with AV that works and a whiteboard that isn’t already covered in someone else’s ideas.',
      images: [U + '07/Meeting-Room-scaled.webp', U + '06/2-next-slide-scaled.jpeg'],
      prices: [{ label: 'Starting from', value: 'HKD 380/HR' }],
      priceNote: 'Save HKD 3250 if billed annually',
      inclusions: [
        inc('Workwise_mobile_18410001_20260612.svg', 'Flexible Booking'), inc('video-call_16982917-1.svg', 'Video Conferencing Equipment'),
        inc('Workwise_pencil-case_1594274_20260512.svg', 'Whiteboard, Markers, and Stationery'), inc('Workwise_technical-support_9570435_20260512.svg', 'On-site Support'),
        inc('Workwise_catering_7467266_20260512.svg', 'Catering Available on Request'),
      ],
      whyTitle: 'Why Choose Meeting Room',
      reasons: [
        why('Equipment.svg', 'Equipment that cooperates', 'The display connects. The mic works. The WiFi holds. We’ve removed the variables that waste the first fifteen minutes of every meeting.'),
        why('Hour.svg', 'Pay only for what you use', 'Book by the hour. No minimum day rates, no idle room fees. If your pitch takes two hours, you pay for two hours.'),
        why('Desk.svg', 'The right first impression', 'A clean, professional room in a good location signals that you take your work seriously. It’s a small detail that clients tend to notice.'),
      ],
      steps: [
        { title: 'Contact Us', text: 'Let us know your requirements—including size, layout, and atmosphere—and we will match you with the perfect space.' },
        { title: 'Book a Slot', text: 'Choose a time that works for you. No endless back-and-forth—just a simple, efficient calendar.' },
        { title: 'Show up & Own It', text: 'Walk into the venue, plug in, and confidently lead your critical meetings. We handle all the details so you can focus on what matters most.' },
      ],
      howImage: U + '06/How-To-2-scaled.webp',
    },

    'virtual-office': {
      title: 'Virtual Office',
      tagline: 'A credible address without the rent.',
      description: 'A professional business address in a location that doesn’t raise eyebrows, plus someone to handle your mail. Useful when you work remotely but don’t want your invoices going to your apartment building.',
      images: [U + '06/1.jpg', U + '06/2-next-slide-scaled.jpg'],
      prices: [{ label: 'Starting from', value: 'HKD 438/M' }],
      inclusions: [
        inc('Workwise_home_2936963_20260512.svg', 'Registered Business Address'), inc('shipping_16782252-1.svg', 'Mail & Courier Handling'),
        inc('Layer_2_00000156589440119701492940000003836087455708871303_.svg', 'Dedicated Phone Number'), inc('calculator_17044911-2.svg', 'Cost-Effective'),
      ],
      whyTitle: 'Why Choose Virtual Office',
      reasons: [
        why('Company.svg', 'A proper business presence', 'A registered business address says more than a residential one. First impressions still matter, even if they’re just on a business card.'),
        why('Address.svg', 'Compliance made simpler', 'Use the address for any document registration. Our team can guide you through the requirements, we’ve done it enough times to know where it gets complicated.'),
        why('Pay.svg', 'Fraction of the cost', 'You get the address, the mail handling, and the phone line without the lease, the fit-out, or the monthly utility bills that come with actual office space.'),
      ],
      steps: [
        { title: 'Contact Us', text: 'Get in touch today to claim your business address.' },
        { title: 'Establish Your Presence', text: 'We handle your mail and packages, helping you project a professional image that shows you mean business.' },
        { title: 'Work From Anywhere', text: 'Run your company from home, a café, or the other side of the globe. Enjoy the benefits of a physical office without the high operating costs.' },
      ],
      howImage: U + '07/Virtua-Office.png',
    },
  };
})();

window.WW_HOME_SPACE_COPY = {
  coworking: { title:'Your desk. Your kind of day.', copy:'A change of scene, a proper desk, and room to get into your flow. Drop in for an hour or make yourself a regular.', label:'For solo days & fresh starts', perks:['Business-grade Wi-Fi','Coffee included','Flexible booking'], image:'coworking.webp' },
  'private-offices': { title:'Big ideas need a little room.', copy:'A furnished, lockable space for you and your team. Settle in, close the door, and make it your own.', label:'For teams finding their rhythm', perks:['Move-in ready','Your own space','24/7 access'], image:'private-office.webp' },
  'meeting-room': { title:'Get everyone on the same page.', copy:'Pitch, plan, or put your heads together. A proper meeting room with the equipment and support to keep things moving.', label:'For your next great conversation', perks:['Book by the hour','Video conferencing','On-site support'], image:'meeting-room.webp' },
  'virtual-office': { title:'Work anywhere. Be here.', copy:'A Hong Kong business address and a team to handle your mail. A professional presence without a full-time office.', label:'For business beyond four walls', perks:['Business address','Mail handling','Dedicated phone number'], image:'virtual-office.webp' }
};
