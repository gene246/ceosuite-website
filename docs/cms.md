# Fixed-template CMS

## ExecPlan

Staff edit plain text, office records, markets, media and contact details in one administrative service. The two public brands continue to ship as a single static artifact. Existing content and compatible URLs come from the repository when a field has no override.

1. [x] Trace the existing source and rendering paths. Create the isolated topic branch.
2. [x] Validate the shared snapshot and integrate it into localization, routing and static export.
3. [x] Persist brand-scoped drafts and revision history. Connect authentication, media, preview and publishing.
4. [x] Exercise the editor, MySQL, static output and deployment recovery locally. Document hosted setup.

## Existing content flow

| Source | Current consumers |
| --- | --- |
| Canonical brand HTML and official packs | Static and development locale renderers, browser glossary, metadata, SEO and share cards |
| Localization region and route catalogs | Locale exporter, regional navigation, canonical/language links, persistent browser navigation and sitemap |
| Brand location and site data | Components, office showcase template, contact/booking dropdowns, guided enquiry and chat |
| Shared globe data and directory | Globe pins and photos, maps, office carousel, directory filters, grouped country/city choices |
| Recovered office markup, city variants and page indexes | Existing office routes, directory/product cards, location and footer links |
| Public contact env and localized regional settings | Phone, WhatsApp and email handoff and standalone shortcuts |
| Brand legal, FAQ, editorial, services, spaces and contact template JS | Brand-specific browser modules and form draft text |

## Design decisions

The public build uses one versioned snapshot for both brands. Draft writes and publication are separate. An immutable revision has its own media manifest. The build credential can only read the latest published snapshot and photos belonging to an identified revision. Published photos remain reachable for rollback.

Confirmed Git state at start was clean on `development` at `ed0db9c`. Work stays on `codex/fixed-template-cms`. Hosted resources and Git remotes require separate approval.

| Changed files | Purpose |
| --- | --- |
| `admin/` | Express routes, staff sessions and CLI, data access, versioned schema, image storage adapters, deploy coordination, labelled forms and integration tests |
| `scripts/build.mjs`, `scripts/locale-routes.mjs`, `scripts/seo.mjs`, `scripts/cms/` | Build modes, snapshot and baseline bindings, archive rules, locale routes, media export and sitemap |
| `shared/js/cms-content.js`, regional navigation/settings, directory, page navigation, localization and enquiry modules in `shared/js/` | Reuse published data inside the existing public components |
| Brand `js/pages/location.js` files and `shared/assets/regional/global.svg` | Reuse both office templates and provide a generic flag for new markets without checked-in flag artwork |
| `render.cms.yaml`, environment examples, agent/localization guides and `scripts/cms.test.mjs` | Hosted preview reference, local handoff and validation |

## Run locally

Use Node **22.23.5** and MySQL **8.0**. Run these commands at the repo root unless stated otherwise.

1. Install the CMS packages with `npm ci --prefix admin`. The public build has no npm dependencies.
2. In MySQL Workbench, create a development database and two local accounts. Use a migration account scoped to that database and a distinct application account. Copy `admin/.env.example` to `admin/.env`; fill the MySQL values and two different random strings, each at least 32 characters, for `CMS_SESSION_SECRET` and `CMS_BUILD_TOKEN`. Leave the preview origin and hook empty to avoid external deploy requests. The local media adapter writes to `admin/local-media/` by default.
3. Run `npm --prefix admin run migrate`. This applies the versioned SQL files and records their hashes in `cms_schema`. In the same terminal, grant a staff account using the commands below. Grant one or both brand scopes as needed.
4. Run `npm --prefix admin start`. Open `http://localhost:3080/admin/`, sign in, save a draft and choose **Generate draft preview**. Use **Publish saved draft** to record a published revision. A missing preview hook shows a retryable deploy status.
5. For a local public artifact, set `CMS_MODE=managed`, `CMS_BUILD_URL=http://localhost:3080` and the corresponding `CMS_BUILD_TOKEN` in the repo root’s ignored `.env`, then run `npm run build`. Serve `dist/` from a static server such as `python -m http.server 8081 --directory dist`. Set `CMS_MODE=default` and build again to recover the repository website while keeping the CMS data.

```powershell
$cmsPassword = Read-Host 'Staff password' -AsSecureString
$env:CMS_STAFF_PASSWORD = [System.Net.NetworkCredential]::new('', $cmsPassword).Password
npm --prefix admin run staff -- grant editor@example.test ceosuite workwise
Remove-Item Env:CMS_STAFF_PASSWORD
```

Use `npm --prefix admin run staff -- disable editor@example.test` to revoke staff access. Granting a new password or changing brand access also invalidates existing sessions. A draft preview is tied to the staff session and expires after ten minutes. The preview uses the same templates, route renderer and media as the managed export. It renders pages on request, and can load the same eligible browser assets as the public site.

### MySQL permissions

Create the schema using `utf8mb4`. Set the migration account grants only on that schema. Run the migration before granting table-specific runtime permissions. Replace the account names, hosts and passwords with your own values in Workbench or a shell on the private database. MySQL needs the connecting host pattern to match the local development app or the Render private network.

```sql
CREATE DATABASE ceosuite_cms CHARACTER SET utf8mb4;
CREATE USER 'ceosuite_migrate'@'localhost' IDENTIFIED BY 'replace-with-migration-password';
GRANT ALL PRIVILEGES ON ceosuite_cms.* TO 'ceosuite_migrate'@'localhost';
CREATE USER 'ceosuite_app'@'localhost' IDENTIFIED BY 'replace-with-application-password';

-- Run the migration before applying these table grants.
GRANT SELECT ON ceosuite_cms.cms_staff TO 'ceosuite_app'@'localhost';
GRANT SELECT ON ceosuite_cms.cms_staff_brands TO 'ceosuite_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON ceosuite_cms.cms_sessions TO 'ceosuite_app'@'localhost';
GRANT SELECT, UPDATE ON ceosuite_cms.cms_drafts TO 'ceosuite_app'@'localhost';
GRANT SELECT, INSERT ON ceosuite_cms.cms_revisions TO 'ceosuite_app'@'localhost';
GRANT SELECT, UPDATE ON ceosuite_cms.cms_publication TO 'ceosuite_app'@'localhost';
GRANT SELECT, INSERT, UPDATE ON ceosuite_cms.cms_deploys TO 'ceosuite_app'@'localhost';
GRANT SELECT, INSERT ON ceosuite_cms.cms_media TO 'ceosuite_app'@'localhost';
```

The migration and staff scripts use `CMS_MYSQL_MIGRATION_USER` and `CMS_MYSQL_MIGRATION_PASSWORD`. Run them from a trusted host or shell that can reach private MySQL. Keep those two variables out of the long-running CMS and static services.

## Render and R2 setup after approval

1. Create a **private** R2 bucket. Keep public access disabled. Create an Object Read & Write token limited to that bucket. Record the S3-compatible endpoint and credentials in your secret store. Keep media versions and an independent copy of the bucket when backing up the CMS. [Cloudflare R2 JavaScript SDK documentation](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/)
2. In the existing Render project, create the MySQL **Private Service** from this repo using `admin/Dockerfile.mysql` and Docker context `admin`. Place it in the same region as the CMS Web Service. Mount its persistent disk at `/var/lib/mysql`, set `MYSQL_DATABASE` and `MYSQL_ROOT_PASSWORD`, and use its internal hostname and port 3306. Open a private shell, create the migration and runtime users, apply the SQL via an authorized private runner, then grant the runtime privileges listed above and create the first staff account. Allow connectivity on the private network only. [Render MySQL private service instructions](https://render.com/docs/deploy-mysql)
3. Create the CMS Web Service from the same repo and branch. Leave the root directory at the repo root, set `NODE_VERSION=22.23.5`, build with `npm ci --prefix admin --omit=dev`, start with `npm --prefix admin start` and check `/healthz`. Set `NODE_ENV=production`, `CMS_ORIGIN` to the service’s HTTPS origin, its runtime MySQL variables, `CMS_SESSION_SECRET`, `CMS_BUILD_TOKEN`, `CMS_MEDIA_DRIVER=r2`, and the four `CMS_R2_*` variables from the example. Test sign-in and a private draft preview before configuring any hook.
4. Create a separate preview Static Site in the same project, with `npm run build` and publish path `dist`. Set `NODE_VERSION=22.23.5`, `CMS_MODE=managed`, `CMS_BUILD_URL` to the CMS HTTPS origin and the matching read-only build token. Set `SITE_URL` to the preview origin if necessary; Render’s external URL is the fallback. Use the headers in `render.cms.yaml` and the workspace overlap policy **Wait**. Verify the initial build serves both brands and `/cms-revision.json` before enabling any deploy hook. [Render deploy overlap policy](https://render.com/docs/deploys#handling-overlapping-deploys)
5. Copy **only that preview service’s** deploy hook into the CMS secret `CMS_PREVIEW_DEPLOY_HOOK` and set `CMS_PREVIEW_SITE_URL` to the preview HTTPS origin. Publish a synthetic test change. Watch the Render build, check the preview marker and confirm **Live on preview** in the CMS. Leave the existing live service configured for `CMS_MODE=default` or with the mode unset. No DNS change is needed.

`render.cms.yaml` is an optional reference for the hosted test stack. It excludes the existing live Static Site and uses Singapore and starter/standard plans as example choices. Review the project, region, plans and branch before syncing. Set the hook only after confirming the preview service identity. The hook’s credential embeds its target, so the CMS cannot independently identify which Static Site a valid hook belongs to. A Render build can fail after accepting the hook; use the preview service’s deploy log for that failure and retry from the CMS after fixing it. [Render Blueprint reference](https://render.com/docs/blueprint-spec)

| Service | Code deploy paths |
| --- | --- |
| Live Static Site | `ceosuite/**`, `workwise/**`, `shared/**`, `scripts/**`, `index.html`, `package.json`, `.env.example`, `render.yaml`. Use these filters when next authorized to update the live service. |
| Preview Static Site | Same public source paths, with its own `render.cms.yaml` configuration. A CMS publish requests a deploy through the preview hook independently of the code filters. |
| CMS Web Service | `admin/**` (excluding its MySQL Dockerfile), the public sources, and the shared build scripts. Draft previews render the same templates from this checkout. |
| MySQL Private Service | `admin/Dockerfile.mysql`. Schema changes use the migration runner, independently of the database container lifecycle. |

## Logical backup and recovery

1. Run the backup from a private host or the MySQL service shell. Hold migration changes while taking a logical backup. Use a dedicated backup user with the rights required by `mysqldump`. Keep the dump encrypted and separate from the database disk, and retain uploaded R2 objects referenced by it.
2. Run `mysqldump --host PRIVATE_HOST --user BACKUP_USER --password --single-transaction --quick --no-tablespaces --set-gtid-purged=OFF --skip-add-drop-table --result-file=ceosuite-cms.sql ceosuite_cms`. Store the file and checksum in approved backup storage. Watch for terminal errors before treating a file as a backup.
3. Test restore into an empty schema on a disposable private MySQL instance. Run `mysql --host RESTORE_HOST --user MIGRATION_USER --password ceosuite_cms_restore` and then `SOURCE /path/to/ceosuite-cms.sql;` in the MySQL client. Recreate environment-specific users and grants separately. Invalidate restored sessions before using the restored schema. Restore or reconnect the associated R2 objects.
4. Run migrations against the restored schema, verify draft and revision counts, sign in, and build a managed preview from its latest snapshot. Verify media integrity and confirm the revision marker. Point the CMS at a restored database or refresh the preview only after approval.

Use **Restore** in the editor to roll back a brand’s content without restoring the database. This creates a new revision with the other brand’s current published content intact. Archive a record to remove it in managed builds. An old route without an approved redirect falls through to the host’s 404. Use a relevant active office or market as the redirect target. Public legacy Work Wise locale aliases remain available. Keep the active and rollback media objects. The CMS retains uploaded objects, so there is no automatic cleanup to accidentally remove rollback media. [Render database backup and restore guidance](https://render.com/docs/disks#restoring-a-snapshot)

## What stays in source

| Area | Ownership |
| --- | --- |
| Page copy | Pages edits text in the canonical HTML and selected official interactive headings. Styling, structured-data schemas, metadata other than the browser title, email/WhatsApp message templates, sitewide UI labels and technical help widgets remain in source. |
| Showcases | A new office uses the brand’s existing data-driven location template. Existing recovered office pages keep their layout. Staff enter coordinates and can open the pin in Maps to check it. Legacy editorial mentions of an office are still editorial copy. |
| Language editions | Pages and office showcase content are entered separately for each advertised language. The editor never translates text. Existing editions keep their official repository content until staff enter an override. New offices require manual name, city, address, headline or description, and every populated showcase section in each active edition before publishing. A new Work Wise office publishes under the three Hong Kong editions. Historical Work Wise URLs remain compatible for existing pages. |
| Enquiries and booking | CMS records feed the website’s office and location choices. Existing hosted Work Wise checkout product IDs, rates and time-slot inventory are maintained separately. New markets that take time-based enquiries need a source update to the time-zone mapping in `shared/js/enquiry-flow.js`. The current external WhatsApp and email draft handoffs remain in use. |
| Photos | The Centennial globe exterior is an independent slot. Office showcase replacements use their own media keys. Social-share images and other curated brand photos remain source-managed. Published media and older versions are retained for restores. |

## Reproduce verification

Run `npm run validate` from the project root in default mode. To run the CMS suite, apply the migration to a fresh disposable schema named `cms_test_<suffix>`, configure restricted runtime and migration credentials, and set `CMS_TEST_MYSQL=1`. Run `npm --prefix admin test`. Add `CMS_TEST_BROWSER=1` for the Chromium checks with Python Playwright installed. Add `CMS_TEST_BUILD=1` for the full public build mode switch and missing-photo test. Start that optional check with a default `dist/` and run it separately from any other command writing `dist/`; it returns the output to default mode. The tests send deploy requests to a loopback stand-in for Render.

The local verification exercised MySQL 8.0.40 with restricted application grants, concurrent publish/restore, failed hook and retry, invalid files and brand scope. A logical dump restored into a fresh schema with matching migration, draft, revision and media counts. Chromium checked staff access, both brands' showcases, country and office choices, locale copy, contacts, and the original → A → B → restored photo sequence in both Singapore globe views and languages. The default browser suite passed nine routes at 1440, 390 and 320 pixels. The full build test checked that a missing photo leaves the prior artifact in place, and that a return to default mode keeps CMS data intact. The final `npm run validate` passed all 64 tests under Node 22.23.5 with the CMS endpoint unavailable.

Render, R2, live HTTPS and the preview CDN remain for hosted verification after approval.
