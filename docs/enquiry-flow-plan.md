# Guided enquiry flow

## Purpose
Replace the overwhelming enquiry forms on CEO SUITE and Work Wise with one visible question or small related group at a time. Preserve original enquiry purposes, location context and WhatsApp/email handoff.

## Architecture and constraints
Static pages contain source forms and per-brand contact templates. Shared Contact builds messages and opens the visitor's app. The new shared enhancement reads these source fields rather than duplicating their labels/options/templates. Original forms remain as a no-JavaScript fallback. Work Wise booking has availability rules, date ranges and estimated pricing that must be retained. No server submission or confirmed booking is implied.

## Milestones
- [x] Read source form schemas and booking rules; build purpose-first guided UI with retained answers and review.
- [x] Style full-width choice tiles, calendar/time/people controls, flagged phone prefixes and responsive focus states.
- [x] Validate all purposes, back/edit persistence, contextual links, channel payloads, booking restrictions, dates, keyboard use and mobile bounds.

## Decisions
Use existing Contact API and country metadata; no new dependencies. Keep answers in the current page only, never persistent browser storage. Do not send test enquiries. Keep ordinary scrolling and reduced motion support.

## Validation and discoveries
`scripts/test-enquiry-flow.py` passes all nine purpose paths at 1440, 390 and 320px on root Live Server. Checks cover step gating, source-form concealment, review/edit persistence, both generated handoff URLs, empty required dates, regional preselection, disabled incompatible offices/end times, multi-date hourly totals and weekly totals. No external messages were sent.

An additional normal-motion mobile browser check verified phone-country search/change, retained email/phone values and invalid phone blocking. Desktop/mobile screenshots were inspected. Two legacy telephone stylesheets used incompatible sprite scaling; the guided prefix picker now uses the original sprite size. Time choices are grouped by day period to avoid an oversized list.

`npm run check`, `npm run build`, JavaScript syntax and diff whitespace checks pass. Build output is `dist/`. Do not run a build during browser tests on Live Server: regenerating configuration triggers a page reload and interrupts the current wizard.

The new test is the regression entry point for central enquiry UX; older form scripts that target the now-hidden original panels need to use this flow instead. The source forms and booking metadata are retained for progressive fallback, and original hosted Work Wise form/booking links are available at review.
