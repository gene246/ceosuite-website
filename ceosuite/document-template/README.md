# CEO SUITE message templates

Edit the `.txt` files in this folder to change enquiry messages. No JavaScript wording changes are needed.

1. Choose the purpose below.
2. Edit its `-email.txt` or `-whatsapp.txt` file and save as UTF-8.
3. Refresh the website. For the live site, publish the updated files through the normal deployment first.

The website fetches these files on each page load with browser caching disabled. They are then reused for that page's messages. The static build copies this folder into `dist/ceosuite/document-template/`.

## Files

| Purpose used by the website | Email | WhatsApp |
| --- | --- | --- |
| general | [general-email.txt](general-email.txt) | [general-whatsapp.txt](general-whatsapp.txt) |
| tour | [tour-email.txt](tour-email.txt) | [tour-whatsapp.txt](tour-whatsapp.txt) |
| tourRequest | [tour-request-email.txt](tour-request-email.txt) | [tour-request-whatsapp.txt](tour-request-whatsapp.txt) |
| tourAny | [tour-any-email.txt](tour-any-email.txt) | [tour-any-whatsapp.txt](tour-any-whatsapp.txt) |
| service | [service-email.txt](service-email.txt) | [service-whatsapp.txt](service-whatsapp.txt) |
| serviceGeneral | [service-general-email.txt](service-general-email.txt) | [service-general-whatsapp.txt](service-general-whatsapp.txt) |
| newsletter | [newsletter-email.txt](newsletter-email.txt) | [newsletter-whatsapp.txt](newsletter-whatsapp.txt) |
| contact | [contact-email.txt](contact-email.txt) | [contact-whatsapp.txt](contact-whatsapp.txt) |
| meetingRoom | [meeting-room-email.txt](meeting-room-email.txt) | [meeting-room-whatsapp.txt](meeting-room-whatsapp.txt) |
| serviceBooking | [service-booking-email.txt](service-booking-email.txt) | [service-booking-whatsapp.txt](service-booking-whatsapp.txt) |
| partner | [partner-email.txt](partner-email.txt) | [partner-whatsapp.txt](partner-whatsapp.txt) |
| career | [career-email.txt](career-email.txt) | [career-whatsapp.txt](career-whatsapp.txt) |

## Writing paragraphs

Email files start with `Subject: Your subject`, followed by a blank line and the message. WhatsApp files contain only the message.

Use a blank line between paragraphs. Within an introduction or contact paragraph, each line is an optional sentence; the website joins these sentences with spaces. Detail rows written as `Label: {field}` stay on separate lines, including in WhatsApp and copied formatted email. A sentence containing placeholders is omitted when all of those fields are empty. Keep independently optional fields in separate sentences to avoid unfinished phrases.

For example:

```text
My name is {fullName}.
You can reach me by email at {email}.

Company Name: {company}
Country: {country}
State: {state}
Building Name: {location}
Number Of Pax: {people}
Preferred Dates: {dates}
```

If no company is supplied, the Company Name row disappears. Keep personal introductions and contact information in paragraphs; use labeled rows for formal enquiry and booking details. Keep the braces around field names; change the surrounding wording freely.

## Supported fields

| Fields | What they contain |
| --- | --- |
| `{fullName}`, `{company}`, `{job}` | Visitor name, company, and role. In career templates, job is the role being applied for. |
| `{location}`, `{officeName}`, `{room}` | Selected office/building, a separate office name, and the selected meeting room, when supplied. |
| `{country}`, `{state}`, `{area}`, `{interests}` | Country, state (from `cityChoice` when needed), combined city/country, and selected workspace or service interests. |
| `{people}`, `{duration}`, `{estimate}` | Attendee count, booking duration, and indicative price. Keep “subject to confirmation” beside estimates. |
| `{dates}`, `{timeRange}`, `{timeZone}`, `{startDate}` | Selected dates, time or time range, office time zone, and proposed starting date. |
| `{property}`, `{askingRent}` | Partnership details. |
| `{email}`, `{phone}`, `{contact}` | Contact details, when provided by the form. |
| `{message}`, `{remark}`, `{notes}` | Additional visitor text. |

The subject can also use original fields such as `{service}`, `{space}`, and `{interest}`. Missing values are removed. The site retains the office time zone selected in the enquiry.

WhatsApp inserts supplied values in bold. Email app links support plain text; the existing **Copy formatted email** action includes bold values for pasting into an email. HTML in a template is treated as text, not executable markup.

Keep WhatsApp concise. Use email for a fuller explanation, requested information, and a professional closing. Do not remove booking details needed to understand the enquiry.

Missing or malformed files stop the handoff and show a retry message; the site does not silently send an outdated template. To introduce a new purpose, its filename must also be mapped in `../data/contact-templates.js`.
