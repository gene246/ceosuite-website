# Fixed-template CMS

The editor keeps the existing CEO SUITE and Work Wise templates. Staff stage changes and use **Publish To Website** to send them through publication together. [VPS disk mode](../VPS-DEPLOYMENT.md) builds and activates the updated website. GitHub mode publishes the batch to the configured deployment branch in one update. Render builds the website from that commit.

## Staff workspace

- **Home** opens a navigable preview of the published website for the selected brand. Choose a page or language, or open the preview at a desktop, tablet or mobile size.
- **Action** starts with **Edit**, **Add** or **Delete**. Building actions go through country and state or district. **Edit** also opens website pages, country settings, photos, contact details and version history where available.
- **Changes** lists staged edits for both brands. Switch the website selector to preview each brand’s changes. **Publish To Website** saves the drafts and sends the batch through one GitHub branch update or one VPS build. GitHub checks and Render deployment run after the branch update.

For website pages, select outlined text or a photo in the visual editor. Open **Search settings and text list** for titles, search descriptions and fields that are hard to reach in the preview.

### Building locations and translations

**Add** uses the country and territory catalogue from Unicode CLDR 49, with updates from the Hong Kong, Philippine and Vietnamese government registers. Existing listings keep their city or state names. Search for a state or enter a place that is missing from the list. Work Wise uses the same workflow for Hong Kong. The [country and state reference](countries-and-states.txt) and the editor list come from `scripts/cms/world-data.mjs`.

Enter the building’s address and select **Find on map**. The pin uses the first result. Check its location, choose a different match, or enter latitude and longitude manually. Changing the address clears the previous pin. The optional `CMS_GEOCODER_URL` accepts an HTTPS Nominatim-compatible search endpoint. The public default is subject to the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/), including user-triggered searches and a one-request-per-second service limit.

Choose which editions get translated copy. **Auto translate everything** fills missing fields and keeps existing translations, including on retry. Review the results before staging. Clear a field to translate it again, type a translation, or clear the edition to use English. **Retranslate selected editions** replaces existing text only for editions the provider returns successfully. The editor uses installed browser language packs and MyMemory where available. MyMemory enforces a daily quota. Dedicated Azure Translator is available through the server-only `CMS_TRANSLATOR_KEY` and optional `CMS_TRANSLATOR_REGION`.

The first exterior photo is used by the globe, cards and menus. Interior photos appear on the building page. Automatic prices are converted using the publish-time exchange rate. If the rate service is unavailable, the last converted values are kept.

Use **Preview change** to check a building, then **Stage Changes**. Choose whether to make another change or open **Changes**. A deleted building can be brought back from **Edit**. Discarding a newly staged country also removes its staged buildings. A server validation error reopens the affected form where possible.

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
