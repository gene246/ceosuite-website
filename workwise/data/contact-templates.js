/**
 * workwise/data/contact-templates.js  -  the PRE-FILLED MESSAGES
 * ---------------------------------------------------------------------------
 * Every WhatsApp / email button on the site picks one of these templates by
 * name (data-template="..."). Edit the wording freely.
 *
 *  - {placeholders} are replaced with form values / data-var-* values.
 *  - A line whose placeholders are all empty is removed automatically.
 *  - `subject` is used for email only (WhatsApp has no subject).
 *
 * The code that uses this file is shared/js/contact.js (read its header).
 * ---------------------------------------------------------------------------
 */
window.CONTACT_TEMPLATES = {

  /* Generic "talk to us" button (floating WhatsApp bubble, footer) */
  general: {
    subject: 'Enquiry from the Work Wise website',
    body: 'Hello Work Wise team,\n\nI found your website and would like to know more about your flexible workspaces in Hong Kong.\n\nThank you.',
  },

  /* "WhatsApp now" buttons on a space page. data-var-space="Coworking" */
  space: {
    subject: '{space} enquiry',
    body: 'Hello Work Wise team,\n\nI am interested in your {space} option.\n\nCould you please share availability and pricing?\n\nThank you.',
  },

  /* Location page buttons. data-var-location="Nan Fung Tower" */
  location: {
    subject: 'Enquiry - {location}',
    body: 'Hello Work Wise team,\n\nI would like to know more about {location}.\n\nCould you please share availability and pricing?\n\nThank you.',
  },

  /* Book a Tour page (fields: name, company, contact, location, date, hours, notes) */
  tour: {
    subject: 'Tour request - {location}',
    body:
      'Hello Work Wise team,\n\n' +
      'I would like to book a tour.\n\n' +
      'Name: {name}\n' +
      'Company: {company}\n' +
      'Email / WhatsApp: {contact}\n' +
      'Preferred location: {location}\n' +
      'Preferred date: {date}\n' +
      'Preferred time: {time}\n\n' +
      '{notes}\n\n' +
      'Thank you.',
  },

  /* Get in Touch page (fields: name, phone, email, company, location, interest, message) */
  contact: {
    subject: 'Enquiry - {interest}',
    body:
      'Hello Work Wise team,\n\n' +
      'My name is {name}.\n' +
      'Company: {company}\n' +
      'Phone: {phone}\n' +
      'Email: {email}\n' +
      'Location: {location}\n' +
      'Interested in: {interest}\n\n' +
      '{message}\n\n' +
      'Thank you.',
  },

  /* Booking page - replaces the original online checkout
     (fields: space, location, duration, date, time, name, phone, email, notes) */
  booking: {
    subject: '{space} booking request',
    body:
      'Hello Work Wise team,\n\n' +
      'I would like to book a space.\n\n' +
      'Space: {space}\n' +
      'Location: {location}\n' +
      'Duration: {duration}\n' +
      'Dates: {dates}\n' +
      'Time: {timeRange}\n' +
      'Estimated total: {estimate}\n\n' +
      'Name: {name}\n' +
      'Phone: {phone}\n' +
      'Email: {email}\n\n' +
      '{notes}\n\n' +
      'Please confirm availability and the total price. Thank you.',
  },

  /* Property owners (Partnerships page form: name, company, property, email, phone, message) */
  partner: {
    subject: 'Partnership enquiry - {property}',
    body:
      'Hello Work Wise team,\n\n' +
      'I am a property owner interested in a Work Wise partnership.\n\n' +
      'Name: {name}\n' +
      'Company: {company}\n' +
      'Property: {property}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n\n' +
      '{message}\n\n' +
      'Thank you.',
  },
};
