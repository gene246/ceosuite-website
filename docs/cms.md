# Fixed-template CMS

The editor keeps the existing CEO SUITE and Work Wise templates. Staff stage changes and use **Publish To Website** to send them through publication together. [VPS disk mode](../VPS-DEPLOYMENT.md) builds and activates the updated website. GitHub mode publishes the batch to the configured deployment branch in one update. Render builds the website from that commit.

## Staff workspace

Open the staff portal on a laptop or desktop. Compact screens from 800 × 480 pixels are supported. Phones and touch-only tablets see a notice before sign-in.

- **Home** opens a navigable preview of the published website. Choose a country and one of its published languages. The CEO SUITE preview opens in Singapore English, and the Work Wise preview opens in Hong Kong English.
- On CEO SUITE **Home**, **Default Landing Page** sets where visitors to the site root go. Choose a country and language, check the destination, then select **Stage Landing Page**. Publish it from **Changes**. Set `SITE_URL` on the CMS service to display a full public link. The destination path is shown when that domain is blank.
- **Action** puts **Edit**, **Add** and **Delete** under **Listed Components**. Choose a list such as buildings, blog posts, news, FAQs, the home showcase, client logos or testimonials. CEO SUITE also has country settings here.
- Under **Individual Components**, select a page to open its visual editor for fixed headings, descriptions, prices and photos. Find fixed pages under the same groups and subgroups as the brand’s website menu. Forms sit with the pages that use them. **Across the Website** contains website photos and contact details. Use **Listed Components → Edit** for building listings, career vacancies and Work Wise workspace listings. For an existing building, **Edit Building Page** opens its page text and prices. Choose the country and language edition before editing page copy.
- **Changes** lists staged edits and deployment history. Expand an edit to see its fields or use **Delete** to remove that row. Use the brand switch to preview either website. **Publish To Website** saves the drafts and sends the batch through one GitHub branch update or one VPS build. If the deployment branch requires a pull request, choose **Request GitHub Review** for each brand.

The deployment clock starts when you confirm **Publish To Website**. **Running Automated Testing** follows the GitHub Actions workflow, and **Deploying** begins when it passes. The clock stops when the CMS sees the expected commit on the public website, or when a VPS release activates. The confirmation and duration are remembered in the browser. Grant the GitHub App **Actions: Read-only** and approve the installation update to display the automated testing stage accurately. Existing installations still confirm successful deployments through the public revision marker if testing status is unavailable.

For website pages, select outlined text or a photo to open its editing controls. Open **Settings** for the browser tab title, search results description and text such as the blog’s category and sort options. On the Work Wise home page, **Settings** also contains the copy, highlights and photos for the Private Offices, Meeting Rooms and Virtual Offices tabs. Page settings and contact details show fields that already have content. Open **Add Optional Details** to fill an unused field.

Listed items show the selected content and its website section on the same screen. **Read Full Article** opens the selected blog post or news article in the preview. **Preview Change** shows an add or edit with your other staged changes. **Preview Removal** shows the section after deletion. Use **Position** to move a home showcase slide, client logo or testimonial. Showcase slides can use an uploaded photo or the building’s photo. Work Wise shows its News link, client logos and testimonials when those lists have content. Use **Language Editions** to enter different copy for any listed item. Leave an edition field empty to use the default copy. In Work Wise, open **Listed Components → Edit → News Page Settings** to change the archive heading and search description by edition. Article bodies support headings, lists and links. **Display Date** sets the date readers see on the article. The article goes live with the batch.

### Career and workspace listings

Use **Listed Components → Add** to create a CEO SUITE career vacancy or a Work Wise workspace listing. Enter its title and description, and choose **Preview Change** to check the new page. A vacancy needs an HTTPS application link or a mailto link. A Work Wise listing needs a booking category. Its display price appears on the listing, and enquiries use the existing form for the selected category.

Use **Edit** to open new and existing listings. **Delete** stages removal from the directory and the published routes. You can cancel a staged removal in **Changes**. Use **Language Editions** to add localized listing copy.

### Building locations and translations

**Add** uses the country and territory catalogue from Unicode CLDR 49, with updates from the Hong Kong, Philippine and Vietnamese government registers. Existing listings keep their city or state names. Search for a state or enter a place that is missing from the list. In Work Wise, **Add** opens the Hong Kong building form, and **Delete** opens the list of existing buildings. The [country and state reference](countries-and-states.txt) and the editor list come from `scripts/cms/world-data.mjs`.

When a CEO SUITE state or city gets its first active listing, **Our Locations** in the footer links to that location’s filtered directory. The footer sorts locations by the edition’s displayed names. The Locations menu groups Hong Kong with China only in China editions. Existing countries keep their desktop columns. New countries appear below them and alternate sides when the columns are similar in height. Longer state lists send new groups to the shorter column. The globe fits its sweep to the active pins and pauses before reversing.

Enter the building’s address and select **Find on map**. The pin uses the first result. Check its location, choose a different match, or enter latitude and longitude manually. Changing the address clears the previous pin. The optional `CMS_GEOCODER_URL` accepts an HTTPS Nominatim-compatible search endpoint. The public default is subject to the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/), including user-triggered searches and a one-request-per-second service limit.

Choose which editions get translated copy. **Auto translate everything** fills missing fields and keeps existing translations, including on retry. Review the results before staging. Clear a field to translate it again, type a translation, or clear the edition to use English. **Retranslate selected editions** replaces existing text only for editions the provider returns successfully. The editor uses installed browser language packs and MyMemory where available. MyMemory enforces a daily quota. Dedicated Azure Translator is available through the server-only `CMS_TRANSLATOR_KEY` and optional `CMS_TRANSLATOR_REGION`.

The first exterior photo is used by the globe, cards and menus. Interior photos appear on the building page. Building details, services and facilities have one input per field. Use **Add Row** for more items and look for an asterisk on required fields. New CEO SUITE listings use the selected country’s currency, shown beside the price. Antarctica has no official currency and asks for a billing currency. Automatic prices use the publish-time exchange rate when available and otherwise keep their last converted values.

Use **Preview change** to check a building, then **Stage Changes**. Choose whether to make another change or open **Changes**. A deleted building can be brought back from **Edit**. A newly added country is attached to the staged buildings that need it. Deleting the last of those changes also removes the new country. A server validation error reopens the affected form where possible.

For the GitHub App, branch protection and Render Secret Files, follow [Set up the staff editor](../PROJECT-GUIDE.md#set-up-the-staff-editor).

## Content and publishing

- `content/ceosuite.json` and `content/workwise.json` store overrides for pages, offices, markets, media, contacts and individual list items. Each list edit has its own staged row. The CMS creates the files on the first relevant save. A checkout without overrides renders the source site. Template developers can keep a text field's identity with a unique HTML `id` or `data-cms-key`. Legacy fields can follow their original text or photo when it matches one field after a template change. Ambiguous matches still need to be reconciled in the content draft.
- `content/photos/<brand>/` holds editor uploads that have been attached to a saved draft. The CMS accepts JPEG, PNG or WebP up to 8 MiB and 30 megapixels and re-encodes uploads before committing them. Save the form within 30 minutes to attach an uploaded photo. The static build copies only referenced photos.
- `cms-review/ceosuite` and `cms-review/workwise` are shared draft branches. Every save checks the loaded version. A changed head or conflicting base edit requires a reload or GitHub conflict resolution. The editor records a draft before publishing so a failed publication can be retried.
- **Deployment History** lists CMS publications with the publishing account’s audit ID. **View Changes** opens the version’s content changes and preview. **Revert to This Version** replaces the selected website’s draft. Staff can review it in **Changes** before publishing. In GitHub mode, super accounts can switch to **All Git Commits** to browse the deployment branch. The history preview renders the selected CMS content with the current templates. Changes to site source files stay in Git.
- Staff sign in with a username. Super, SEO and Owner accounts can edit and publish for their assigned brands. Viewers can browse saved information and preview drafts. [Set up staff accounts](cms-staff-accounts.md)
- Approved page copy and selected interactive text keep each locale's official fallback. Office and market templates, design, structured-data schemas and enquiry message templates remain source-managed. Archives can redirect to an active entry. A new office requires the applicable locale editions, photo and verified coordinates before review. Work Wise creates new offices for its Hong Kong editions.

## Local editor setup

For local testing against a disposable GitHub repository with this code, copy `admin/.env.example` to ignored `admin/.env`. Set the repository, app and installation IDs, a random `CMS_SESSION_SECRET` of at least 32 characters, and the paths to the two private files. Run `npm --prefix admin start` and open `http://localhost:3080/admin/`. The automated tests use a local fixture and make no GitHub changes.

Review branches are readable by members with repository access. The public build reads published content and photos from the deployment branch. For a local copy of the merged artifact, run `npm run build` and serve `dist/` with a static file server. The source preview launched by `npm run dev` is for template work.

## Verification and cutover

Run `npm run validate` and `npm --prefix admin test`. To exercise the full signed-in browser and draft preview, set `CMS_TEST_BROWSER=1` with Python Playwright and Chromium installed. Set `CMS_TEST_BUILD=1` to export the merged fixture into a disposable directory. The CMS suite exercises secret-file auth, GitHub token generation, version conflicts, review creation, two brands and local rendering from merged content.

Before commissioning the editor, verify all four roles, a batch save and the resulting public deployment on staging. If an older MySQL or R2 CMS contains content, export and review its published overrides and media before switching. Keep those resources available until the Git-backed release and any needed drafts have been verified.
