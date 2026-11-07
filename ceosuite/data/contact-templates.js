/**
 * ceosuite/data/contact-templates.js  -  the PRE-FILLED MESSAGES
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

  /* Generic "talk to us" button (floating WhatsApp bubble, header, footer) */
  general: {
    subject: 'Enquiry from the CEO SUITE website',
    body: 'Hello CEO SUITE team,\n\nI found your website and would like to know more about your workspace solutions.\n\nThank you.',
  },

  /* "Book a tour" buttons on a location page. data-var-location="Centennial Tower" */
  tour: {
    subject: 'Tour request - {location}',
    body: 'Hello CEO SUITE team,\n\nI would like to book a tour of {location}.\n\nCould you please let me know the available times?\n\nThank you.',
  },

  /* "Book a Tour" form on a location page (fields: name, company, email, phone, date, time, remark; var: location) */
  tourRequest: {
    subject: 'Tour request - {location}',
    body:
      'Hello CEO SUITE team,\n\n' +
      'I would like to book a tour of {location}.\n\n' +
      'Name: {name}\n' +
      'Company: {company}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n' +
      'Preferred date: {date}\n' +
      'Preferred time: {time}\n\n' +
      '{remark}\n\n' +
      'Thank you.',
  },

  /* Header "Book a Tour" (no specific location chosen yet) */
  tourAny: {
    subject: 'Tour request',
    body: 'Hello CEO SUITE team,\n\nI would like to arrange a tour of one of your business centers.\n\nCould you please let me know the available locations and times?\n\nThank you.',
  },

  /* Service "From $X" / "Book now" buttons on a location page.
     data-var-service="Day Pass"  data-var-location="Centennial Tower" */
  service: {
    subject: '{service} enquiry - {location}',
    body: 'Hello CEO SUITE team,\n\nI am interested in {service} at {location}.\n\nCould you share availability and the latest pricing?\n\nThank you.',
  },

  /* Page-level "Enquire now" on a service page (no location chosen). data-var-service="Coworking" */
  serviceGeneral: {
    subject: '{service} enquiry',
    body: 'Hello CEO SUITE team,\n\nI am interested in your {service} options.\n\nCould you please share availability and pricing?\n\nThank you.',
  },

  /* Newsletter "Subscribe now" button in the footer */
  newsletter: {
    subject: 'Newsletter subscription',
    body: 'Hello CEO SUITE team,\n\nPlease add me to your newsletter.\n\nThank you.',
  },

  /* Contact Us page form (fields: company, firstName, lastName, email, phone, location, interest, message) */
  contact: {
    subject: 'Enquiry - {interest}',
    body:
      'Hello CEO SUITE team,\n\n' +
      'My name is {firstName} {lastName}.\n' +
      'Company: {company}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n' +
      'Preferred location: {location}\n' +
      'Interested in: {interest}\n\n' +
      '{message}\n\n' +
      'Thank you.',
  },

  /* Book a meeting room page (fields: name, company, email, phone, location, date, time, people, message) */
  meetingRoom: {
    subject: 'Meeting room booking - {location}',
    body:
      'Hello CEO SUITE team,\n\n' +
      'I would like to book a meeting room.\n\n' +
      'Name: {name}\n' +
      'Company: {company}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n' +
      'Location: {location}\n' +
      'Date: {date}\n' +
      'Time: {time}\n' +
      'Number of people: {people}\n\n' +
      '{message}\n\n' +
      'Please confirm availability and pricing. Thank you.',
  },

  /* Service booking page (fields: name, company, email, phone, location, service, startDate, message) */
  serviceBooking: {
    subject: '{service} booking - {location}',
    body:
      'Hello CEO SUITE team,\n\n' +
      'I would like to book: {service}.\n\n' +
      'Name: {name}\n' +
      'Company: {company}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n' +
      'Location: {location}\n' +
      'Preferred start date: {startDate}\n\n' +
      '{message}\n\n' +
      'Thank you.',
  },

  /* Partner page - property owners (fields: firstName, lastName, property, email, phone, location, askingRent, message) */
  partner: {
    subject: 'Partnership enquiry - {property}',
    body:
      'Hello CEO SUITE team,\n\n' +
      'I am a property owner interested in partnering with CEO SUITE.\n\n' +
      'Name: {firstName} {lastName}\n' +
      'Property: {property}\n' +
      'Location: {location}\n' +
      'Asking rent: {askingRent}\n' +
      'Email: {email}\n' +
      'Phone: {phone}\n\n' +
      '{message}\n\n' +
      'Thank you.',
  },

  /* Career "Apply" buttons. data-var-job="Marketing Manager" */
  career: {
    subject: 'Job application - {job}',
    body: 'Hello CEO SUITE HR team,\n\nI would like to apply for the position of {job}.\n\nI will attach my CV to this message.\n\nThank you.',
  },
};
