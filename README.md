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
