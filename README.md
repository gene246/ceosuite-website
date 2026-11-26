# CEO SUITE and Work Wise

This repository contains both brands’ public websites and an optional staff editor. The public site is static and runs on Render. The editor saves changes to GitHub for review and runs without a database.

## Run locally

Install Node.js 22.23.5 or a newer patch in the Node 22 series. From the project root, run:

```sh
npm run dev
```

Open [localhost:8080](http://localhost:8080/). Press `Ctrl+C` to stop the server. The public site needs no npm install. For custom enquiry settings, copy `.env.example` to `.env` and update the values there.

## Where to make changes

| Change | Where to edit |
| --- | --- |
| CEO SUITE pages | `ceosuite/` |
| Work Wise pages | `workwise/` |
| Shared styles, scripts and locale settings | `shared/` |
| Staff-managed copy, locations and photos | The staff editor |

Edit the source files. Render rebuilds `dist/` and the generated locale pages.

## How changes go live

Staff preview changes in the editor, check the diff, then confirm a push to GitHub for review. Once the pull request is approved and merged into `main`, Render builds and deploys both brands from Git. Developers also use pull requests for source changes.

Run `npm run validate` before opening a pull request. To build a local copy of the deployed output, run `npm run build` and serve `dist/`.

## More details

- [Set up the staff editor](PROJECT-GUIDE.md#set-up-the-staff-editor) for the GitHub App, branch protection and Render Secret Files.
- [Deploy on another host](PROJECT-GUIDE.md#deploy-on-another-host) to use your own domains and hosting service.
- [Project guide](PROJECT-GUIDE.md) for Render deployment, localization, design checks and recovering the reference site.
