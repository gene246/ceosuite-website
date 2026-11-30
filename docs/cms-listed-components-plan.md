# CMS listed components

## Purpose

Staff can add, edit, reorder and remove items from website lists. They can also open the fixed page editor directly from Action. Both websites use the existing staging, preview, publication and history screens.

## Existing System

The staff editor stages individual records. The GitHub and disk repositories validate and save those records. `scripts/cms/managed.mjs` supplies the same content and routes to authenticated preview and the static export. Existing articles have both listing data and localized HTML. FAQs, the home gallery, logos and testimonials have source markup that needs to remain available in older revisions.

## Constraints

Keep existing page URLs and published copy. Reuse private photo uploads and the existing CMS permission checks. Accept plain text from the forms and escape it at the rendering boundary. Keep changes on development.

## Implementation Plan

1. Add individual list records to existing snapshots and read older snapshots with an empty list of changes. Verify baseline records, valid edits, rejected fields and photo references.
2. Apply records to the shared preview and export pipeline. Verify article URLs and cards, FAQ search, and ordered homepage lists. Work Wise starts with empty collections for News, Client Logos and Testimonials.
3. Add list forms and a separate fixed-content entry on Action. Reuse staging and image previews. Verify the forms and browser preview against the disposable CMS fixture.
4. Review the diff and run site and CMS checks.

## Progress

- [x] Identified the source data, preview pipeline, and existing CMS forms.
- [x] Implement list storage, rendering, and backward-compatible reads.
- [x] Implement Action forms and previews for both brands.
- [x] Pass targeted tests for list rendering, regional article variants, and fixed price edits.
- [x] Run the site validation, signed-in browser tests, and a fixture publication build.

## Validation

Run `npm run validate` and `npm --prefix admin test`, including the Playwright option where possible.

## Surprises and Discoveries

Work Wise has a blog and FAQ directory. Its homepage has a single featured hero location with two images. It lacks a news directory and homepage client and testimonial sections.

## Decision Log

Use sparse per-item records so staff can remove one staged edit independently and restore older publications. Use existing source lists as defaults. New and updated article routes render in the brand’s existing article shell.

Keep list copy shared across a brand's editions and preserve localized source text when an edit leaves the field alone. Fixed page fields still use the country and language selectors. Match older article URLs using the official edition identity recorded in the route catalogue.

## Risks

Keep official unedited locale copy and archived URLs aligned with the visible lists. Verify empty, single item and multiple item homepage states.

## Outcome

Both brands support the listed-item forms, image uploads, and private previews. Each staged item can be removed independently. Fixed page edits use the visual editor. All 79 site tests and 9 CMS tests passed, and the fixture publication exported new articles and their photos for both brands. The changes are local on development.
