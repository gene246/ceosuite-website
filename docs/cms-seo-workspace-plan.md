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
