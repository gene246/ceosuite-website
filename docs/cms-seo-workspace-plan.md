# SEO editing and publishing

## Purpose

Staff can select copy or a photo on the page, work across pages and locations, and save a batch from one place.

## Existing system and constraints

The editor uses fixed templates and versioned content snapshots. The GitHub publisher requires production branch review and checks. The disk publisher builds and activates releases directly. Keep brand access, read-only access, validated uploads, and version conflict detection in both modes.

## Implementation plan

1. Add a preview-first workspace with selection context, page settings, and photo replacement. Verify the editor and published renderer use the same bindings.
2. Queue edits across records and replace list syntax with structured controls. Verify multiple countries and office records can be submitted together.
3. Validate the complete batch before publication. Start a disk release or submit to the protected GitHub workflow from the same action. Verify permission failures, version conflicts, and publication status.

## Progress

- [x] Trace the current editor, snapshot and publication flow.
- [x] Implement the page preview, photo and search settings, and office preview.
- [x] Implement batch editing, country and language controls, and publication status.
- [x] Verify both storage modes, batch validation, and authenticated browser workflows.

## Decisions and risks

Keep the existing public templates and authorization rules. Disk mode provides direct publication and reports when the build activates. GitHub mode reports that approval is pending until the protected branch accepts publication. Cities are represented by their offices in the existing directory model.

Photo fields use the same normalized asset URL in the field catalogue and locale renderer. Work Wise’s Simplified Chinese edition uses the region supplied by the catalogue because its locale identifier omits the Hong Kong suffix.

## Validation

The website validation, focused CMS renderer tests, and authenticated Chromium checks passed. The disk fixture saved two countries, two offices in different cities, page copy and a replacement photo in one request. The GitHub fixture verified review submission and read-only access.

## Outcome

The workspace is implemented locally. The hosting environment determines whether saving starts a direct build or requests approval. Production rollout and publication through the hosted services remain separate from local verification.

## Home, Action and Changes

Staff start with the current website, choose Edit, Add or Delete, and review a batch before publishing. The workspace reuses the existing forms, authenticated preview renderer and publish services. Work Wise retains its Hong Kong-only market model.

- [x] Trace the two storage modes, preview routes, country data, translation clients and coordinate rendering.
- [x] Move the action picker and staged list into the three main screens. Verify navigation, permissions and both previews with the browser fixture.
- [x] Update the CLDR picker and generate the reference text from the same inputs. Verify country and subdivision coverage and preserve existing location labels.
- [x] Preserve completed translation fields and reject stale or invalid pins before staging. Verify provider failures, retries, and saved coordinates in published output.
- [x] The publishing fixtures, website validation, final CMS browser suite and public globe pin regression passed.

The existing translator and geocoder have external availability, language coverage and quota limits. The workspace retains manual translation and coordinate entry. Production deployment remains outside this implementation.

CLDR 49 still lists Vietnam's old provinces and omits Negros Island Region in the Philippines. The generator adds the latest national lists for those markets and the Hong Kong districts. The reference and picker were checked against each other for all 257 countries and territories and 4,443 location choices.

The GitHub fixture confirmed that both brands reach the deployment branch through one fast-forward update. The disk fixture confirmed that both brands use one release and one live pointer update. Live public-provider samples returned text for all nine configured non-English languages and coordinates for a Singapore address. No production credentials or write paths were used. Browser checks covered all three roles, add, edit and delete, the prompt after staging, and both private previews. The public globe regression checked pin placement during motion.

## Changes table and deployment timing

The Changes tab shows each staged edit in a table with its own delete control. A country created for its first building appears with the listing and is retained while another staged building needs it. Saved draft changes appear alongside edits staged in memory. Draft deletion checks the loaded version and never alters the public branch.

The workspace progress header starts its clock when Publish To Website is confirmed. GitHub workflow status separates automated testing from deployment. The public site revision marker confirms completion. VPS mode uses its existing activation result. Work Wise starts building actions in Hong Kong and skips the country and state prompts for adding or deleting a building.

- [x] Trace the table, draft saves and deployment confirmation.
- [x] Implement row deletion and the Hong Kong building actions. The CMS fixtures verified that another staged row and other saved draft records survive deletion.
- [x] Connect the segmented progress header to publication, workflow status and the live marker. The CMS fixtures covered workflow failure, the legacy marker and a matching revision from an older commit. Chromium verified that the timer stops after the matching commit reaches the website.
- [x] Run the website and CMS validation suites. All 70 website tests and all nine CMS tests passed, including the Chromium checks.

GitHub Actions read access is optional for existing installations. The timer and live confirmation still work without it. Confirmation is measured when the browser observes the public marker, since the CMS does not own the Render deployment event stream.

## CMS review follow-up

Staff need to publish under the repository's branch rules. Template changes must preserve saved fields. The CMS uses GitHub draft branches or VPS storage, with one fixed set of public templates per brand. Existing saved drafts, roles, URLs and approvals must continue to work.

- [x] Check hosted branch rules and handle rejected publications without losing the draft. Verify review submission with a disposable GitHub repository fixture.
- [x] Keep CMS field bindings stable through template changes and preserve existing overrides. Run focused rendering and compatibility checks.
- [x] Add locale controls and preserve existing article formatting. Verify the published editions and template settings.

GitHub returned HTTP 403 for both private-repository branch rules endpoints because the feature requires a plan upgrade. The direct publication path stays available alongside the existing reviewed path. The checkout remains on the engineering branch for implementation and verification. Staff can send staged changes for GitHub review. Direct publication errors distinguish a moved branch from a rejected write at the same branch tip.

Unique template IDs and explicit keys keep edits attached to their fields. An old unkeyed field can be reassigned when its fingerprint matches one field. Conflicting or ambiguous matches need a developer to identify the intended field. Existing articles retain their original markup until staff edit the body. The body editor supports headings, lists and links. The date field is display-only.

Staff accounts stay in the hosting secret file. Staff will be able to create and remove career and Work Wise workspace listings. Existing page templates and the Work Wise booking flow remain in use. Shared navigation controls need a separate decision.

- [x] Add career and workspace listing forms and routes. Careers use a staff-supplied application link. Work Wise listings use an existing booking category and a display price.
- [x] Verify creation, localization, routing, publication and removal for both brands.

The clean Windows checkout passed the website validation gate with 86 tests and the CMS fixture suite with Chromium enabled. A separate Chromium flow created, previewed and published both listing types and tested GitHub review for a workspace edit. Renderer tests covered localized listings, application and booking links, and withdrawal from the directory and route catalog.

## Editing Forms and Release History

The CMS workspace switches between brands with a two-position control. Blocking requests use one loading indicator. Building details, facilities and services use repeatable inputs while storing the same content format. New listings use the selected market's currency. Previously saved prices keep their original denomination.

Release history belongs to Changes. Staff see CMS publications for the selected website. Super accounts may also browse the deployment branch's Git commits. The detail view shows the selected revision's changes and an authenticated content preview. Reverting stages a new draft. Historical Git commits are retained. Known test releases are excluded from the CMS and their test listing is removed from historical previews.

- [x] Verify navigation, the busy state, repeatable fields and UK and Australian currency defaults in Chromium.
- [x] Verify role-scoped history, historical media, test-listing exclusion and draft-only restoration using disposable fixtures.
- [x] Run the website and CMS validation suites. All 70 website tests and nine CMS tests passed, including Chromium.
