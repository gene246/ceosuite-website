# Fixed-template CMS

The editor keeps the existing CEO SUITE and Work Wise templates. Staff stage changes and use **Publish To Website** to send them through publication together. [VPS disk mode](../VPS-DEPLOYMENT.md) builds and activates the updated website. GitHub mode publishes the batch to the configured deployment branch in one update. Render builds the website from that commit.

## Editing a page

Choose the page, country and language. Select outlined text to edit on the page, or use the text box beside the preview. Select an outlined photo to replace it or edit its alternative text. Open **Search settings and text list** to edit the browser title, search description and text that is hard to reach on the page.

Move to another page, country or office to keep adding changes. **View changes** shows the batch and **Preview site** opens the batch in a separate tab. Choose **Publish To Website** when the staged changes are ready. Keep the editor tab open while working. In disk mode the status shows when the new site is live. In GitHub mode the confirmation means the content has reached the deployment branch. It appears online when Render finishes the deployment.

**Building listings** has two tabs. **Make a change** offers Add a country, Add a state, Add a building, Edit a building and Delete a building (Work Wise, which is Hong Kong only, offers the last three). Each change is one short path with a breadcrumb trail back to Home:

- Add a country: search every country, pick its state, then fill in the building.
- Add a state: pick a country on the website, pick a state it does not list yet, then fill in the building.
- Add a building: pick a country and a state on the website, then fill in the building.
- Edit or delete: pick a country, a state and a building. Deleted buildings stay listed under Edit and can be brought back.

Countries, currencies, official languages and first-level states come from Unicode CLDR via `admin/public/world-data.json`; `scripts/cms/world-data.mjs` regenerates it for a newer CLDR release. A state name that is not listed can be typed in. A new country is staged together with its first building, with its currency and languages filled in and editable.

The building form is one page: location (the address places the map pin automatically, with other matches and manual coordinates available), name, headline, description, details, exterior and interior photos, services with prices, facilities, contact and languages. **Exterior photos** (the first is the main photo) feed the globe, cards and menus. **Interior photos** join them on the building's own page. Every building appears on all country websites. **Languages** chooses the editions that get the building's text, with **Select all** and **Auto translate everything**; the other editions show the English text. An edition that is included must be complete.

**Preview change** shows the building as one card in any language. **Stage this change** adds it to **Staged changes**, which lists every staged change of both brands in one line each (added, edited, deleted or restored) with **Discard** and, for buildings, **Edit**. Discarding a new country also discards the buildings staged inside it. Below the list, a private preview shows this brand's website with every staged change applied. **Publish To Website**, in the bar at the bottom of every screen, asks "Are you sure you want to publish all current changes to the website?" and then publishes the staged changes of CEO SUITE and Work Wise together. Published versions can be restored from **Version history**. A publish the server rejects reopens the building at the field it named.

Auto translate uses installed browser language packs where available and sends the remaining office text directly from the editor’s browser to MyMemory. Requests omit CMS credentials and the page URL. The public service has a daily quota. For a dedicated translation allowance configure Azure Translator on the CMS service using `CMS_TRANSLATOR_KEY` and optionally `CMS_TRANSLATOR_REGION`. A retry fills only the missing fields.

Prices are entered once in one currency. With **Convert automatically**, each edition shows the price in its country's currency, rounded to three significant figures. The CMS re-converts on every publish using that day's rates from open.er-api.com (one request per hour at most). If the rate service is unavailable, the publish still goes ahead and converted prices keep their previous values. With **Enter each country's price myself**, staff type each edition's price in the Languages step. Exchange-rate conversion changes published prices without a separate approval, so check the Preview.

**Preview** shows every section in any edition, with **Edit** links back to each step. **Add to changes** queues the listing with other edits; **Save and publish now** publishes at once. Queued listings can be edited again or undone from the home screen. Removing a building archives it and can send its old page to another building. Removed buildings stay under **Edit a building** and can be brought back. Published versions can be restored from **Version history**. A save that the server rejects reopens the building at the field it named.

For the GitHub App, branch protection and Render Secret Files, follow [Set up the staff editor](../PROJECT-GUIDE.md#set-up-the-staff-editor).

## Content and publishing

- `content/ceosuite.json` and `content/workwise.json` store overrides for pages, offices, markets, media and contacts. The CMS creates the files on the first relevant save. A checkout without overrides renders the source site.
- `content/photos/<brand>/` holds editor uploads that have been attached to a saved draft. The CMS accepts JPEG, PNG or WebP up to 8 MiB and 30 megapixels and re-encodes uploads before committing them. Save the form within 30 minutes to attach an uploaded photo. The static build copies only referenced photos.
- `cms-review/ceosuite` and `cms-review/workwise` are shared draft branches. Every save checks the loaded version. A changed head or conflicting base edit requires a reload or GitHub conflict resolution. The editor records a draft before publishing so a failed publication can be retried.
- **Version history** shows recent saved drafts and published versions, with timestamps and links to GitHub. Compare a version with the current draft or restore it as a draft and publish it with Publish To Website. Remove an older version from the list or return it from **Removed versions**. The original Git commits remain. Keep the draft branches to retain individual saved drafts. For older published history, follow the GitHub link and use a revert PR if needed.
- Super and SEO can edit and publish for their assigned brands. Viewer can browse the same saved information and preview drafts without write permissions. Existing staff rows without a role get SEO permissions. Set `role: "viewer"` explicitly for a read-only account.
- Approved page copy and selected interactive text keep each locale's official fallback. Office and market templates, design, structured-data schemas and enquiry message templates remain source-managed. Archives can redirect to an active entry. A new office requires the applicable locale editions, photo and verified coordinates before review. Work Wise creates new offices for its Hong Kong editions.

## Local editor setup

For local testing against a disposable GitHub repository with this code, copy `admin/.env.example` to ignored `admin/.env`. Set the repository, app and installation IDs, a random `CMS_SESSION_SECRET` of at least 32 characters, and the paths to the two private files. Run `npm --prefix admin start` and open `http://localhost:3080/admin/`. The automated tests use a local fixture and make no GitHub changes.

Review branches are readable by members with repository access. The public build reads published content and photos from the deployment branch. For a local copy of the merged artifact, run `npm run build` and serve `dist/` with a static file server. The source preview launched by `npm run dev` is for template work.

## Verification and cutover

Run `npm run validate` and `npm --prefix admin test`. To exercise the full signed-in browser and draft preview, set `CMS_TEST_BROWSER=1` with Python Playwright and Chromium installed. Set `CMS_TEST_BUILD=1` to export the merged fixture into a disposable directory. The CMS suite exercises secret-file auth, GitHub token generation, version conflicts, review creation, two brands and local rendering from merged content.

Before commissioning the editor, verify the three roles, a batch save and the resulting public deployment on staging. If an older MySQL or R2 CMS contains content, export and review its published overrides and media before switching. Keep those resources available until the Git-backed release and any needed drafts have been verified.
