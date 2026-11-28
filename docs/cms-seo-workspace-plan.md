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
