# Project documentation

- First-time setup and preview: [root README](../README.md).
- Staff editor setup, Render deployment and development reference: [project guide](../PROJECT-GUIDE.md).
- Generated reports and design wireframes: [reports/](reports/), [wireframes/](wireframes/).
- Superseded design and implementation plans: [archive/](archive/).
- Regional routing and content ownership: [localization](localization.md) and [routing decisions](archive/localization-routing-plan.md).
- Assets and optimization: [asset optimization](asset-optimization.md).
- Security findings, corrections and evidence: [VA scans](scans/Compiled-VA-and-Developer-Practices-Report-2026-11-21.md).
- Current remediation work: [execution plan](va-remediation-execplan.md) and [disposition](va-remediation-results.md).
- Third-party provenance and security backports: [dependency inventory](third-party.md).

The plans in `archive/` retain historical decisions; their existence does not mean unfinished work. Update the owning topic when behavior changes instead of creating parallel descriptions. The repository maintainer owns build/runtime updates; brand content and legal policy require the relevant business owner.

## Content and route policy

Do not consolidate pages based on `-copy`, `-2` or `-3` suffixes alone: recovered content can differ by language or region. `shared/data/localization/routes.json` is the public route catalog. Compare content, locale and inbound references before adding explicit redirects; preserve existing URLs. No content deletion or speculative redirect is part of the VA repairs.

## Validation

Use Node 22 with current security patches (`.nvmrc` / `.node-version`). Run `npm run validate` for syntax, canonical/root/shared dependencies, vendor checks, a fresh build, export dependency verification and Node tests. It builds its own `dist` prerequisite, so a clean or stale export does not need a separate preparation step. The build only packages `dist`; `npm run routes:local` separately refreshes physical source previews. `npm run dev` renders fresh routes dynamically.

The toolchain now pins **22.23.5** or later within Node 22, including Render's `NODE_VERSION`. Run `npm run check:dependencies` before build and `node scripts/check-dependencies.mjs --dist` afterwards. `npm run check:advisories` queries OSV for established dependency versions; `npm run inventory:vendor` refreshes the complete vendored asset hash inventory after a reviewed update.

For a future Swiper update, record the current gallery baseline with `python scripts/test-swiper-upgrade.py --record-baseline`, change the pinned version in `scripts/update-swiper.py`, run it, regenerate the vendor inventory, then run the comparison without `--record-baseline`. Screenshots/metrics stay under reports. The runtime source is verified against upstream bytes; compatibility code is outside that payload. Do not re-record a baseline to conceal a regression.

Run `npm run test:browser` with the dev server running (or set `VA_BASE_URL` to a different preview origin). Browser checks require Python Playwright: install `playwright`, then `python -m playwright install chromium`. Older `scripts/test-*.py` files record specific historical UI expectations; choose those relevant to the change, rather than treating all visual snapshots as current requirements.

After importing recovered HTML, run `npm run harden:html`, then validate. Extracted scripts live in `shared/js/recovered-inline` and preserve script order; they are not a new application framework.
