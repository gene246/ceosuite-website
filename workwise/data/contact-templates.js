/* Purpose-specific templates: email is formal; WhatsApp is concise.
 * Edit wording here. Contact fills {fields} and omits empty optional lines.
 */
window.CONTACT_TEMPLATES = {
  "general": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like information about your workspace solutions.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Enquiry",
      "body": "Dear Work Wise Team,\n\nI would like information about your workspace solutions.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease recommend suitable workspace options and share current availability, pricing, what is included, and the next steps.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "space": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like to learn more about your workspace options.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Enquiry — {space}",
      "body": "Dear Work Wise Team,\n\nI would like to learn more about your workspace options.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease provide details of suitable locations, current availability, pricing, facilities included, and relevant membership terms. I would appreciate your recommendation on an appropriate option and information about arranging a viewing.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "location": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like further information about the office indicated below.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Office Enquiry — {location}",
      "body": "Dear Work Wise Team,\n\nI would like further information about the office indicated below.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share current availability, pricing, facilities, access arrangements, and relevant terms. I would also appreciate details of how to arrange a viewing and the information your team needs to prepare a suitable proposal.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "tour": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like to arrange a tour of your office.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Office Tour Request — {location}",
      "body": "Dear Work Wise Team,\n\nI would like to arrange a tour of your office.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease advise whether my preferred date and time can be accommodated, or suggest alternatives. Kindly include the meeting point, the name of the person who will welcome me, and any information required before the visit.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "contact": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI am writing to enquire about your workspace solutions.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Enquiry — {interest}",
      "body": "Dear Work Wise Team,\n\nI am writing to enquire about your workspace solutions.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease review my preferences and recommend the most appropriate locations and services. I would appreciate a proposal outlining availability, applicable pricing, included facilities, and any relevant minimum terms.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "booking": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like to enquire about reserving workspace for the schedule outlined below.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Booking Enquiry — {space}",
      "body": "Dear Work Wise Team,\n\nI would like to enquire about reserving workspace for the schedule outlined below.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease confirm whether the selected workspace and location are available for the proposed dates and times. Kindly provide the final quotation, including applicable taxes or additional charges, together with the booking terms, access arrangements, and steps required to secure the reservation.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "partner": {
    "whatsapp": {
      "body": "Hello Work Wise Team,\nI would like to explore a potential property partnership with your organisation.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease advise on the next steps for a partnership discussion."
    },
    "email": {
      "subject": "Partnership Enquiry — {property}",
      "body": "Dear Work Wise Team,\n\nI would like to explore a potential property partnership with your organisation.\n\nName: {fullName}\nCompany: {company}\nCountry: {country}\nState: {cityChoice}\nOffice / Location: {location}\nInterest: {interest}\nService: {service}\nSpace: {space}\nDuration: {duration}\nPreferred Date: {date}\nPreferred Start Date: {startDate}\nPreferred Time: {time}\nDates: {dates}\nTime Range: {timeRange}\nNumber Of People: {people}\nEstimated Total: {estimate}\nProperty: {property}\nAsking Rent: {askingRent}\nPosition: {job}\nEmail: {email}\nPhone: {phone}\nContact: {contact}\n{message}\n{remark}\n{notes}\n\nPlease review the preliminary company and property information below and advise whether it aligns with your current partnership requirements. I would welcome an introductory discussion about suitable operating models, the assessment process, commercial considerations, and documentation required to evaluate this opportunity.\n\nThank you for reviewing my enquiry. Please reply with your recommendations and let me know if any additional information would help your team prepare a response. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  }
};

