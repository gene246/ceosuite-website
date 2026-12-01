// Follow each brand's navbar. Route IDs stay the same across language editions.
const navigation = {
  ceosuite: [
    {label:'Home', pages:['index.html']},
    {label:'Locations', pages:[['locations.html','Location Directory']]},
    {label:'Office & Services', pages:['office-services.html'],
      sections:[
        {label:'Private Offices', pages:[['serviced-office.html','Private Offices']]},
        {label:'Coworking', pages:['co-working.html',['office-amp-services-coworking.html','Coworking Overview']]},
        {label:'Virtual Offices', pages:['virtual-offices.html',['office-amp-services-virtual-offices.html','Virtual Offices Overview']]},
        {label:'Meetings & Events', pages:['conference-facilities.html',['office-amp-services-meeting.html','Meetings & Events Overview'], 'book-a-meeting-room.html','partials/book-a-meeting-room.html']},
        {label:'Business Support', pages:[['services.html','Business Support'],['office-amp-services-business.html','Business Support Overview']]},
      ]},
    {label:'Compare Plans', pages:['compare-plans.html']},
    {label:'About Us', pages:['about-us.html'], sections:[
      {label:'Our Company', pages:['our-brands.html','frequently-asked-questions.html','careers.html',['partner-page.html','Partners'],'partials/partner-page.html']},
      {label:'Resources', pages:['blog.html','news.html']},
    ]},
    {label:'Enquire Now', pages:['contact-us.html','partials/contact-us.html']},
    {label:'Booking', pages:['service-booking.html','partials/service-booking.html','booking-detail.html']},
  ],
  workwise: [
    {label:'Home', pages:['index.html']},
    {label:'Our Spaces', pages:[['spaces.html','Explore All Spaces'],'coworking.html','private-offices.html',['meeting-room.html','Meeting Rooms'],'virtual-office.html']},
    {label:'Locations', pages:[['locations.html','Explore Hong Kong']]},
    {label:'Good to Know', pages:[['why-choose-us.html','Why Work Wise?'],['blogs.html','Stories & Ideas'],'news.html','faqs.html',
      ['property-owner.html','Partner With Us'],'partials/property-owner.html']},
    {label:'Get in Touch', pages:['get-in-touch.html','partials/get-in-touch.html']},
    {label:'Come Take a Look', pages:['book-a-tour.html','partials/book-a-tour.html']},
    {label:'Booking', pages:['booking.html','partials/booking.html']},
  ],
};

export function listingPageGroup(page) {
  const directory=page.split('/')[0];
  return ({location:'offices',career:'careerPages',product:'workspacePages',blog:'blog',news:'news'})[directory];
}

export function websitePageGroups(brand, pages, pageLabel) {
  const remaining=new Set(pages.filter(page=>!listingPageGroup(page)));
  const group=({label,pages=[],sections=[]})=>{
    const entries=pages.map(page=>Array.isArray(page)?page:[page,pageLabel(page)])
      .filter(([id])=>remaining.delete(id));
    const children=sections.map(group).filter(section=>section.entries.length||section.children.length);
    return {label,entries,children};
  };
  const groups=[...(navigation[brand]||[]),
    {label:'Footer',pages:['privacy-policy.html','terms-of-use.html']},
    {label:'System Pages',pages:['404.html','post.html','blog-post.html','product-category/uncategorized-en-hk.html']},
  ].map(group).filter(section=>section.entries.length||section.children.length);
  if(remaining.size) groups.push(group({label:'Other Website Pages',pages:[...remaining].sort()}));
  return groups;
}
