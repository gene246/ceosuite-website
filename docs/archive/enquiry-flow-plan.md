# Guided enquiry flow

## Purpose
Provide a concise purpose-first enquiry flow for CEO SUITE and Work Wise, with WhatsApp/email handoff. The November 2026 functionality update is recorded in `content-functionality-plan.md`.

## Architecture and constraints
`shared/js/enquiry-flow.js` reads the existing source forms, which remain hidden fallbacks. `shared/js/enquiry-clock.js` provides a 24-hour clock snapped to 30-minute intervals. `shared/js/location-directory.js` supplies country/state ordering, with Singapore first. Each brand's `document-template/` folder contains separate purpose-specific email and WhatsApp `.txt` templates. `data/contact-templates.js` maps the existing purpose keys to filenames; `shared/js/contact.js` fetches the text and fills the values. No server booking or automatic message delivery occurs.

## Current behaviour
Single-choice tiles and single-date calendars advance immediately. Back retains answers. Manual fields, the clock, and multi-date selections use Continue. Only manual input fields show validation errors; unavailable booking choices remain disabled. The contact-details, additional-notes and direct-office-contact sections are omitted. Company name is requested only for partnerships, alongside the visitor's name. Existing URL context and Work Wise space compatibility, date rules and estimates are retained; hourly estimates include half-hours.

## Validation
Run `python scripts/test-content-functionality.py` against the local dev server on port 8080. It exercises all nine purposes at 1440, 390 and 320px, generated channel payloads, responsive comparisons, and state/office navigation. Handoffs are intercepted. Older `test-enquiry-flow.py` expectations describe the superseded multi-step flow and are not the current regression entry point.
