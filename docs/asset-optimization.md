# Optimized media and CJK fonts

Production uses pre-generated assets. `npm run build` does not need Python,
FFmpeg, an image service, or an extra browser library.

## Results (17 November 2026)

| Assets | Before | After |
| --- | ---: | ---: |
| 129 oversized image copies | 333.43 MiB | 34.83 MiB |
| Partner video | 21.30 MiB | 8.63 MiB |
| Complete CJK font coverage | 20.31 MiB | 23.55 MiB |

The net asset saving is approximately 308 MiB. Font splitting increases aggregate
font storage slightly to retain every character, while the common text subset is
only 321–532 KiB per face. Unrequested subsets are not downloaded. This is not a
claim that pages using system CJK fallbacks previously downloaded full Noto fonts.

Validation includes all 129 WebP files and 48 font files decoding in Chromium;
all 91,541 original mapped characters and their advances preserved; representative
regular/bold text pixel-identical against the original CSS font faces; video SSIM
0.98207 with frame count and duration unchanged. Browser checks cover both brands
at desktop, tablet and mobile widths, plus accordion keyboard and motion behaviour.

## Images

Oversized JPG/PNG assets use WebP. Images retain their aspect ratio and are not
cropped; the longest edge is capped at 2560 pixels. Existing CSS continues to
control placement and cropping. Alpha is checked pixel-for-pixel after resizing.
Color profiles are retained. Identical source copies receive identical encoded
bytes. Source HTML, CSS, data and scripts reference the new extensions, including
responsive `srcset` candidates.

The offline optimizer tries WebP qualities 88, 92 and 95, requiring an SSIM score
of at least 0.965 against the resized original. It falls back to lossless if that
threshold is not met. A visual check is still required: the metric does not replace
reviewing buildings, text, gradients or transparent artwork.

## Fonts

The existing Noto Sans TC, SC, JP and KR faces are split into WOFF2 subsets.
Subset `00` covers current translation text, interface text and basic Latin.
Remaining characters are partitioned into disjoint Unicode ranges of up to 2048
characters. Both theme stylesheets point to the same shared files. All original
mapped characters, variable axes and default character advances are preserved;
`font-display: swap` remains enabled.

This does not change the approved brand font pool or replace the current system
fallback stacks in `shared/css/typography.css`. A page downloads a Noto subset only
when its font selection actually requests that face and those characters. New
translations can use the fallback shards immediately; rebuilding the common
subset is an optional optimization, not a requirement for displaying new text.

## Video

The partner video keeps its MP4 URL, H.264 compatibility, 1920×1080 resolution,
30 fps and all 488 frames. Encoding uses x264 slow/CRF 25, yuv420p and MP4 fast
start. Existing poster, `preload="none"` and intersection-based loading remain.

## Updating assets

Use a separate Python environment with `pillow`, `fonttools[woff]`, `scikit-image`
and `imageio-ffmpeg`. The latter supplies FFmpeg for offline preparation only.

```
python scripts/optimize-assets.py images --backup <external-originals-directory> --report <external-image-report.json>
python scripts/optimize-assets.py fonts --backup <external-originals-directory> --report <external-font-report.json>
python scripts/optimize-assets.py video --backup <external-originals-directory> --report <external-video-report.json>
```

Run each preparation step against original inputs in a clean checkout, not as a
deployment command. Font preparation expects the original complete WOFF2 files
and original face declarations; those are recoverable from Git history or the
external backup. Use a new backup directory for a new batch. Do not overwrite a
previous batch's originals. Reports contain sizes, image scores/dimensions and
font coverage counts.

After preparation, run `npm run build`, `npm run check` and the deployment and
localization tests. Inspect both brands on desktop, tablet and mobile, check CJK
font loading, and play the deferred partner video. Git history is intentionally
preserved; smaller current assets reduce fresh deployment payloads, but do not
remove old blobs from existing clones.
