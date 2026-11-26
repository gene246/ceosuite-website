# Git-backed CMS ExecPlan

## Purpose

Staff keep the fixed-template editor and private draft previews. Saves become commits on a review branch. An editor requests review in GitHub and a maintainer merges to publish through the current Render Static Site.

## Existing system

`admin/app.mjs` already provided sign-in, brand-scoped editing, image validation and private previews. It used MySQL for persistence and requested a Render preview deploy. The static exporter in `scripts/build.mjs` already applied approved snapshots to both brands and all locales.

## Constraints

- Preserve public templates, routes, validation and the production Render Static Site. The editor uses a separate Render Web Service.
- No live provisioning, credential changes or pushes. Staff hashes and the GitHub App private key stay in server-only secret files.
- Review branches are brand-scoped. Require explicit GitHub review for publication and reject stale saves. Never force-update a branch.

## Implementation plan

1. Add secret-file staff authentication, bounded sessions and a local masked password hash command. Validate good and bad credentials, CSRF, logout and brand scope.
2. Add GitHub App authentication and review-branch persistence with version checks. Commit content and referenced photos together. Test conflicting saves, branch updates and reviewed publication against a GitHub API fixture.
3. Reuse the current renderer for authenticated previews and public builds from checked-out content. Verify drafts stay private and both brands render merged content.
4. Update Render configuration, the editor workflow, tests and setup instructions. Run the public and CMS validation gates.

## Progress

- [x] Trace editor, publication and rendering code.
- [x] Replace persistence and authentication.
- [x] Connect Git-backed review and static builds.
- [x] Finish the public validation gate and record the handoff.

## Validation

- `npm run validate` passes. The public build exported 5,562 locale routes from the baseline checkout and all 64 tests passed.
- `npm --prefix admin test` passes using an isolated GitHub API fixture.
- `CMS_TEST_BROWSER=1` and `CMS_TEST_BUILD=1` pass. Chromium covers staff sign-in, review links, both brands and private preview. The merged fixture exported 5,733 locale routes.
- The password command was checked in an interactive terminal with test input. It hid the password and produced a cost-12 bcrypt hash.
- The review path guard accepts its brand's content and photos and rejects the other brand, application code and unsupported files. Both Render Blueprints parse and disable automatic previews.

## Surprises and discoveries

The former optional Render preview used a build credential and a deploy hook. Git-backed publication builds entirely from the checked-out files.
GitHub requires its object media type to inspect photos larger than 1 MiB through the Contents API. The editor explicitly requests it when carrying a photo forward into another commit.

## Decision log

Use one shared review branch per brand to preserve the current shared-draft workflow. Commit photo bytes with the saved records so that reviewing or reverting the content also covers the assets. Use Render Secret Files and short-lived GitHub App installation tokens. Keep sessions in process memory so the app can start without a database or a durable disk.

## Risks

The editor requires one service instance. The repository owner must enforce review and passing checks on the deploy branch and keep the app out of the bypass list. Old MySQL or R2 content, if any exists, requires a separate export before switching the live editor.

## Outcome

The editor, private previews and merged-commit export are implemented. The runbook covers configuration and rollback. Live GitHub and Render settings have not been changed.

## Editor acceptance and portability

Staff need to preview form edits before a Git write, review changes before pushing, and inspect timestamped versions. Super and SEO can edit both brands when assigned both scopes. Viewer can read published and saved draft content, previews, diffs and history. Existing accounts without a role remain editors.

1. Add server-side roles, portable host and trusted-proxy settings, and a preview that applies a validated form record without committing it. Verify session cookies through a non-Render proxy and deny viewer writes.
2. Build per-brand Git history, comparisons, rollback and removal from the active history list. Preserve old commits and keep all content changes on the protected review path. Validate the version and referenced media before writing.
3. Rework editor navigation, form actions and confirmation dialogs. Verify unsaved preview, comparison, cancel, confirmed push, PR review, history and read-only flows in Chromium at desktop and phone widths.
4. Update the setup guide, run the CMS fixture and website validation, and record which hosted checks remain.

### Progress

- [x] Roles, portable deployment and unsaved preview.
- [x] Git version history and draft actions.
- [x] UI and browser acceptance.
- [x] Release checks and documentation.

### Decisions

Keep the first save to Git behind a field diff and explicit confirmation. Restoring an old version writes a new draft commit. Removing a version hides it from the active CMS list and preserves the underlying Git commit. The public build ignores version visibility metadata.

### Validation and outcome

Chromium passed at desktop and phone widths against the local GitHub fixture. It covered all account roles, the draft preview inside the editor, review dialogs, canceled and confirmed pushes, history comparison and restore, and both brands. API tests also passed for custom HTTPS origin, secure cookies through a configured proxy, and rejected Viewer writes.

The merged-content build rendered 5,733 locale routes. `npm run validate` passed all 64 website tests. A temporary `.env` with a custom domain produced matching `robots.txt` and sitemap entries for both brands. The setup guide includes three account templates and non-Render deployment settings. Hosted GitHub and deployment smoke tests remain pending.

## Disk publishing and same-domain hosting

Keep GitHub mode as the default for Render. Add disk mode for the Linux VPS using the same editor and authentication. Both deployment guides use `main` after local validation on `development`.

- [x] Add explicit mode selection and root commands that preserve private settings.
- [x] Save version-checked drafts and photos to disk, build immutable releases in a child process and switch the public link after validation.
- [x] Route private previews under a dedicated path. Add a Render frontend service that serves the static export and forwards CMS paths to the separate backend.
- [x] Verify both workflows, proxy behavior, roles, restart persistence, and failure recovery. Document Render and Linux setup.

Publish only the selected brand's draft. Build both public sites from that draft and the other brand's published content. Keep publish metadata beside the release, outside the public folder, so the active link is the source of truth.

Local validation passed all 64 website tests and seven CMS checks, including Chromium in both modes and the split-service proxy for GitHub mode. The disk integration also ran the real release builder, checked photo and draft persistence, and verified that a failed build kept the active release. The local Windows test uses atomic file replacement for the release pointer. Linux uses a symlink. Render and Nginx deployment checks remain pending.
