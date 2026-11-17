# Asset optimization

## Purpose
Reduce downloads and deployed asset size on CEO Suite and Work Wise without changing content, image crops, typography or responsive layouts. Commit and push to main after verification.

## Existing System
The static build copies `ceosuite`, `workwise` and `shared`, then generates locale pages with `scripts/locale-routes.mjs`. Images have brand-local and recovered shared copies. Both theme stylesheets use the shared Noto variable fonts. The partner video is deferred until near the viewport.

## Constraints
Preserve aspect ratios, transparency, all supported font characters and variable weights. Keep originals recoverable outside deployment and through Git history. No history rewriting. Keep video playback/deferred loading intact. Include the preceding accordion changes in this authorized commit.

## Implementation Plan
1. Inventory oversized tracked assets and capture baseline pages; record original hashes and sizes.
2. Convert oversized images to high-quality WebP, update source references, and validate dimensions, alpha and visual similarity.
3. Split CJK fonts into common-content and complete fallback subsets with disjoint unicode-range rules; verify glyph coverage and metrics.
4. Encode the active video as compatible H.264 MP4 with fast start; compare frames and duration.
5. Build, validate links and representative localized desktop/mobile pages, review changes, commit and push main.

## Progress
- [x] Inventory and baseline
- [x] Image conversion
- [x] Font subsets
- [x] Video compression
- [~] Build, browser checks, commit and push

## Validation
129 image copies: 333.43 MiB to 34.83 MiB; minimum SSIM 0.9652, alpha preserved, no stale source references. Video: 21.30 MiB to 8.63 MiB; 488 frames and 16.266667 seconds retained, SSIM 0.98207, fast-start atom order verified. Source-page checks across six pages at 1440, 768 and 390 pixels found no broken images, failed local requests or horizontal overflow. Deferred video playback verified. Changed JavaScript syntax and Git whitespace checks pass.

All 129 WebP files also decode in Chromium at expected dimensions. All 18 accordion interaction cases pass across desktop/tablet/mobile. CJK subsets preserve all 91,541 mapped characters, default advances and variable axes. Representative TC/SC/JP/KR text at 400 and 700 weight is pixel-identical to the original CSS-loaded fonts in Chromium. Normal TC text requests only the common subset; a rare character correctly requests an additional shard.

Production build and link checks pass. All eight deployment/localization tests pass, including exact source/Render parity for all 2,792 locale routes. Final deployment-browser checks cover nine localized routes at 1440, 768 and 390 pixels with no broken images, failed local requests, uncaught errors or horizontal overflow. The production export is 706.15 MiB. Pending: commit and push.

## Surprises and Discoveries
129 tracked JPG/PNG copies exceed 1 MiB, totaling 333.4 MiB. Local recovery archives are already excluded from deployment; removing them is outside this change.

Current typography selects brand fonts with system CJK fallbacks on sampled locale pages; declared Noto faces do not imply that every visitor downloads them. Preserve those font choices. Explicit browser font-load tests will verify the Noto subsets independently.

Complete Unicode coverage incurs 3.23 MiB of total subset overhead, while typical Noto text needs only a 321–532 KiB common subset. The image/video savings exceed that overhead by about 308 MiB. Original fonts and images are retained outside the repository; existing Git history is preserved.

## Decision Log
Use shipped static assets, not a runtime image service or new browser dependency. Keep full Unicode coverage through on-demand subsets rather than dropping characters absent from current content.

The first build encountered a transient external-drive mkdir ENOENT. The same directory creation immediately succeeded; a clean full rebuild and all generated-route parity tests subsequently passed without changing routing code.
