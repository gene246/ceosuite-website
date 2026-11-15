/* Purpose-specific introductions and closing paragraphs.
 * Contact builds {details} from supplied fields, omitting empty values.
 */
window.CONTACT_TEMPLATES = {
  "general": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like information about your workspace solutions.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Enquiry",
      "body": "Dear CEO SUITE Team,\n\nI would like information about your workspace solutions.\n\n{details}\n\nPlease recommend suitable workspace options and share current availability, pricing, what is included, and the next steps.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "tour": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to arrange a tour of your office.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Office Tour Request — {location}",
      "body": "Dear CEO SUITE Team,\n\nI would like to arrange a tour of your office.\n\n{details}\n\nPlease advise whether my preferred date and time can be accommodated, or suggest alternatives. Kindly include the meeting point, the name of the person who will welcome me, and any information required before the visit.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "tourRequest": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to visit your office to assess its suitability for my workspace requirements.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Office Tour Request — {location}",
      "body": "Dear CEO SUITE Team,\n\nI would like to visit your office to assess its suitability for my workspace requirements.\n\n{details}\n\nPlease confirm whether a tour can be arranged at my preferred date and time, or suggest alternatives. I would appreciate details of the facilities available to view, the meeting point, and any arrangements I should make before arriving.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "tourAny": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to arrange a tour of one of your business centres.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Office Tour Request",
      "body": "Dear CEO SUITE Team,\n\nI would like to arrange a tour of one of your business centres.\n\n{details}\n\nPlease help me identify a suitable location and share the available appointment times. I would appreciate information about the workspace options that can be viewed, together with the meeting point and any requirements for attending.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "service": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI am interested in your services.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Service Enquiry — {service}",
      "body": "Dear CEO SUITE Team,\n\nI am interested in your services.\n\n{details}\n\nPlease share the available options, latest pricing, facilities or support included, and any applicable minimum commitment. I would appreciate your recommendation on a suitable arrangement and the information needed to proceed.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "serviceGeneral": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like further information about your business services.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Business Service Enquiry — {service}",
      "body": "Dear CEO SUITE Team,\n\nI would like further information about your business services.\n\n{details}\n\nPlease provide an overview of the available arrangements, service inclusions, fees, and expected setup times. I would appreciate advice on selecting an appropriate option and the next steps for discussing my requirements.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "newsletter": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to subscribe to your newsletter.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Newsletter Subscription Request",
      "body": "Dear CEO SUITE Team,\n\nI would like to subscribe to your newsletter.\n\n{details}\n\nPlease advise how I can receive updates about your locations, services, and company news. Kindly confirm the subscription process and provide information about managing my communication preferences.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "contact": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI am writing to enquire about your workspace solutions.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Workspace Enquiry — {interest}",
      "body": "Dear CEO SUITE Team,\n\nI am writing to enquire about your workspace solutions.\n\n{details}\n\nPlease review my preferences and recommend the most appropriate locations and services. I would appreciate a proposal outlining availability, applicable pricing, included facilities, and any relevant minimum terms.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "meetingRoom": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to enquire about a meeting room for my planned meeting or event.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Meeting Room Enquiry — {location}",
      "body": "Dear CEO SUITE Team,\n\nI would like to enquire about a meeting room for my planned meeting or event.\n\n{details}\n\nPlease review the proposed location, date, time and attendance below and advise which rooms would be suitable. Kindly provide availability, capacity, equipment included, catering options where available, and a quotation setting out applicable charges and booking terms.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "serviceBooking": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to enquire about your workspace and business services.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Business Service Enquiry — {service}",
      "body": "Dear CEO SUITE Team,\n\nI would like to enquire about your workspace and business services.\n\n{details}\n\nPlease advise on the scope of the selected service, the information needed to get started, and whether the preferred start date can be accommodated. I would appreciate a proposal outlining fees, inclusions, timelines, and any relevant service terms.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "partner": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI would like to explore a potential property partnership with your organisation.\n\n{details}\n\nPlease advise on the next steps for a partnership discussion."
    },
    "email": {
      "subject": "Partnership Enquiry — {property}",
      "body": "Dear CEO SUITE Team,\n\nI would like to explore a potential property partnership with your organisation.\n\n{details}\n\nPlease review the preliminary company and property information provided and advise whether it aligns with your current partnership requirements. I would welcome an introductory discussion about suitable operating models, the assessment process, commercial considerations, and documentation required to evaluate this opportunity.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  },
  "career": {
    "whatsapp": {
      "body": "Hello CEO SUITE Team,\nI am writing to express my interest in the position indicated below.\n\n{details}\n\nPlease share availability and the next steps. Thank you."
    },
    "email": {
      "subject": "Application Enquiry — {job}",
      "body": "Dear CEO SUITE Team,\n\nI am writing to express my interest in the position indicated below.\n\n{details}\n\nPlease advise on the application process, documents required, and submission deadlines. I will provide my curriculum vitae and supporting information for your consideration and would welcome the opportunity to discuss my suitability for the role.\n\nThank you for your assistance. I look forward to hearing from you.\n\nKind Regards,\n{fullName}"
    }
  }
};
