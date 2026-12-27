# Current Status

Updated: 2026-12-27

## Active product direction

### Beta Home

The user is iterating on `/beta_home` as a visual clone/sandbox of the default Home, before deciding whether to release the new design. Beta should display published books like the real Home, while `/` remains untouched.

Implemented so far:

- Separate `BetaHome` component and `beta-home.css` stylesheet.
- Published catalog loading.
- Default Home Selection item source via `getHomeCourseShelfRows(courses)`; beta relabels the row through i18n.
- Category rows for the selected audience, horizontal swipe tracks, compact covers, and beta-specific layout.
- Beta-only search input and fixed slogan ribbon with CSS-drawn pots.
- Recent visual iterations attempted to align book bottoms with wooden separator bars and place category labels on/in the bar.

Known current weakness:

- Shelf label/bar/book positioning has required repeated CSS overrides. Check current computed layout and final cascade before further edits; there may be duplicate/conflicting selectors in `beta-home.css`.
- CSS-drawn pot spans may have zero layout width because width is defined for the pseudo-elements/container inconsistently. Inspect actual `getBoundingClientRect()` and screenshot before assuming visible pots.
- Device emulation reported inconsistent `window.innerWidth` during recent checks (393 requested but 157 actual at one point). Validate with a normal viewport or check browser zoom/device toolbar scale.
- The beta visual must remain isolated. Previous accidental changes to shared Home/styles were reverted; do not touch them for beta-only iterations.

User visual preferences:

- Main audience is mobile.
- Fill available screen; avoid excess outer margins/padding.
- Show about 4-5 small covers at once per row where viewport allows, and allow horizontal swiping for more.
- Keep recognizable category sections and wooden divider/shelf bars.
- Books should rest directly on the divider, not float/lift.
- Category labels should be visually integrated with their shelf bar.
- Footer slogan should feel professional, compact, and not childish. Do not use emoji. A tasteful drawn/downloaded plant-pot image is acceptable, but do not add an asset without checking licensing/source and rendering.
- Keep the top menu as the existing `LibraryTopBar`.

### EPUB batch upload

- A moderate chunk approach was selected after both extremes were tested: all-chapter scrolling was too much, while 280-word fragments were too small.
- `injectPageAnchors()` in `src/utils/epubImport.ts` currently uses `targetWords = 400` and `minWords = 200`.
- Anchor density checks in chapter expansion rebalance unusually dense/sparse EPUB anchors; blank ranges are filtered and image-only sections preserved.
- New batch imports use this logic. Existing verified EPUB uploads have not been batch-repaired or migrated.
- Keep real TOC/chapter boundaries and direct EPUB locations. Avoid per-paragraph tiny pages or unbounded one-step chapter lengths.
- EPUB progress is not currently CFI-based; course progress is step-index based. CFI persistence remains future work and was discussed but not implemented.

## Latest verification

- Recent `pnpm run build` succeeded.
- Vite emitted an existing CSS warning: unexpected `}` around minified source location 759. It did not block the build. Investigate only if the source changes make it relevant.
- Build also reports the existing large JavaScript chunk warning (>500 KB). Do not refactor unrelated bundles during UI iterations.
- Recent browser screenshots and computed style checks were performed for BetaHome, but the final rendered state should be checked again after future CSS edits.

## Safe next steps

1. Inspect current `BetaHome.tsx` and the complete `beta-home.css` before editing; do not append another override block without understanding the existing cascade.
2. Reproduce at a regular 393x852 phone viewport and desktop width; capture screenshot and inspect dimensions.
3. Resolve shelf layout structurally if possible: add explicit beta shelf wrapper markup or a beta-only board element, rather than piling pseudo-element overrides.
4. Keep all beta changes scoped to beta files. Check `/` after beta CSS work.
5. Run `pnpm exec tsc --noEmit`, focused browser validation, and `pnpm run build`.
6. Do not deploy or rewrite existing course records unless specifically requested.
