# Third-party browser assets

Local asset paths retain their recovered names for compatibility. A `prelive.ceosuite.com` directory name is not a network destination. Preserve upstream licenses and attribution when updating these files.

| Component | Version / origin | License / maintenance |
| --- | --- | --- |
| Swiper in both recovered theme `js/app.js` bundles | 14.4.0, upstream npm distribution | MIT; https://github.com/nolimits4web/swiper/tree/v14.4.0; adjacent `shared/js/vendor/swiper.LICENSE` |
| Alpine CSP in both theme `public/js/_alpine.min.js` files | 3.17.5, `@alpinejs/csp` CDN distribution | MIT; https://github.com/alpinejs/alpine |
| jQuery | 3.7.1, recovered WordPress assets | MIT; https://github.com/jquery/jquery |
| jQuery Migrate | 3.4.1, recovered WordPress assets | MIT; https://github.com/jquery/jquery-migrate |
| Leaflet | 1.9.4, local atlas vendor assets | BSD-2-Clause; https://github.com/Leaflet/Leaflet |
| jQuery UI Widget/Position/Datepicker | 1.14.2, recovered WordPress assets | MIT; https://github.com/jquery/jquery-ui |
| International Telephone Input | 25.3.0, embedded theme module | MIT; https://github.com/jackocnr/intl-tel-input |
| Vanilla LazyLoad | 17.8.3, recovered plugin assets | MIT; https://github.com/verlok/vanilla-lazyload |
| Paper Shaders | recovered subset under `shared/js/vendor/paper-shaders` | Preserve its adjacent upstream license; exact package release not established |
| Liquid logo reveal | local adaptation of zanwei/glass-icon-reveal | MIT; adjacent `liquid-logo-reveal.LICENSE` |
| Unicode CLDR country, currency, language and state data (staff editor only) | 49.0.0, generated into `admin/public/world-data.json` by `scripts/cms/world-data.mjs` | Unicode License v3; https://www.unicode.org/license.txt; source and license named inside the JSON file |

## Swiper upstream upgrade

Both embedded JavaScript engines are now the actual upstream **14.4.0** release. The earlier 11.0.7 engine and local merge backport were removed in full. `scripts/update-swiper.py` verifies the npm tarball's SHA-512 integrity before reading the selected distribution and license; no package install/lifecycle scripts run. Tests compare the embedded payload's SHA-256 with its upstream identity and exercise the upstream merge function with malicious data and modified Array methods.

The theme adapter remains outside the byte-verified upstream payload. It disables newly inserted navigation SVGs, preserves the old offset-sizing convention, and supplies sufficient physical slides for the navigation-only Work Wise galleries. Copies use the same artwork, remain invisible when inactive, and expose the original logical image count to assistive technology. Legacy CSS **declarations are unchanged**, verified by hash; their old library-version comment is replaced by an accurate theme-compatibility label while copyright/license notices remain. These styles contain no JavaScript engine.

`shared/js/vendor/swiper-version.json` records npm integrity, source URL, payload hashes and CSS declaration hashes. `security-inventory.json` records both complete theme bundle hashes. `asset-inventory.json` identifies **all 60 vendored JS/CSS files** by content hash, size and available version evidence. Unknown upstream releases are explicitly identified as recovered/adapted snapshots rather than assigned invented package versions.

Run `npm run check:dependencies` for offline source integrity/signature checks, `node scripts/check-dependencies.mjs --dist` for export verification and `npm run check:advisories` for the current OSV advisory lookup. The online check is not a guarantee about unknown/new vulnerabilities or components without established upstream versions.

References: https://github.com/nolimits4web/swiper/security/advisories/GHSA-hmx5-qpq5-p643, https://github.com/nolimits4web/swiper/issues/8189 and https://swiperjs.com/changelog (14.2.0 includes the follow-up hardening; this site uses 14.4.0).

## Update process

Review upstream advisories and licenses before each release involving vendor assets. Pin downloaded versions, record hashes/provenance, and test both brands, mobile navigation, slider controls and reduced motion. The Alpine CSP distribution replaces expression compilation to support a policy without `unsafe-eval`; its license remains MIT. Other recovered plugin assets remain under their original upstream notices and need a fuller inventory before declaring an exhaustive SBOM.
