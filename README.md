# CEO SUITE and Work Wise

Both public sites are static. Staff use `/admin/` on the same hostname. Work on `development` and deploy from `main`.

## Run locally

Use Node 22.23.5 or a newer Node 22 patch. Run `npm run dev` from the project root to preview the public site at `http://localhost:8080`.

```sh
npm ci --prefix admin
npm run mode:view
```

For the CMS, copy `admin/.env.example` to `admin/.env` and set up the [staff accounts](PROJECT-GUIDE.md#3-generate-the-staff-password-hashes). In disk mode, set `CMS_DATA_DIR` to an absolute path outside the checkout. Run `npm --prefix admin start` and open `http://localhost:3080/admin/`.

## Choose a CMS mode

| Command | Result |
| --- | --- |
| `npm run mode:view` | Show the effective mode and where it came from. |
| `npm run mode:switch -- github` | Save drafts to GitHub and request review. This is the Render prototype and the default. |
| `npm run mode:switch -- disk` | Save drafts and photos to disk. Publish builds and switches the VPS release. |

The switch edits `admin/.env`. Restart the CMS to apply it. Service environment variables take precedence. The root `.env` supplies public settings such as `SITE_URL` and enquiry contacts. Use `.env.example` for those keys. Switching modes leaves each mode’s drafts in its own storage.

## Deploy

- [Render prototype](PROJECT-GUIDE.md#two-render-web-services). Connect both Web Services to `main`. The frontend serves the static build and forwards `/admin/`, `/api/` and private preview requests to the CMS.
- [Linux VPS](VPS-DEPLOYMENT.md). Set disk mode, build the first release and point Nginx at the live folder. Super and SEO can publish independently. Viewer has read-only access.

Run `npm run validate` for the public site and `npm --prefix admin test` for the CMS. See the [project guide](PROJECT-GUIDE.md) for content paths, localization and build details.

## Automated checks and deployment

GitHub Actions runs site validation, CMS integration and browser tests, globe regression checks, and the secret scan on every push and pull request. Results appear in the repository's **Actions** tab and on each commit. Tests use disposable staff accounts and local fixtures.

For each existing Render service, set **Settings > Auto-Deploy > After CI Checks Pass**. The three Render YAML files use the same setting for Blueprint-managed services. A failed check blocks automatic deployment. Deployments continue to use `main`.

Add regression tests alongside existing tests when fixing bugs. Files matching `scripts/*.test.mjs` and `admin/test/*.test.mjs` run automatically. Register new Python browser checks in `.github/workflows/validate.yml`. Routine full suites run in GitHub Actions. Use local targeted tests when diagnosing a failure.

## Editing and review

Choose a page, country and language in the CMS. Edit outlined text directly on the rendered page. Use **Page fields** for browser titles and content hidden by the template. Layout remains controlled by the website templates.

Country settings include language checkboxes and a link to that country's contacts. Office creation, photos and history use their dedicated sections.

**Preview** opens a separate review tab with Laptop, Tablet and Mobile widths. It shows the draft at the time you selected Preview, even if you keep editing in the CMS. Select Preview again to refresh it. Private previews are available only in the same staff session and expire after ten minutes.

In GitHub mode, **Push draft** saves to the draft branch. **Submit for approval** opens or updates a pull request. Approval and merge to `main`, followed by passing CI, trigger Render deployment. In VPS disk mode, **Publish** builds and switches the live release.
