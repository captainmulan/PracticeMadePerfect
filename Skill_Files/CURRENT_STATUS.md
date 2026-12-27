# Current Status

Updated: 2026-12-27

## Active product direction

### Beta Home

The user is iterating on `/beta_home` as a visual clone/sandbox of the default Home before deciding whether to release the new design. Beta displays published books like the real Home; `/` remains untouched.

Implemented so far:

- Separate `BetaHome` component and `beta-home.css` stylesheet.
- Beta loads published books and uses `getHomeCourseShelfRows(courses)` for Selection.
- Beta category shelves also mirror default Home's Myanmar Books, Newly Added, and Current Reading rows: Myanmar is detected by language/category tags, newest course index sorts first, and Current Reading reads the saved local progress keys.
- Beta-specific top branding is `ForYourWisdom`, with a small plant-pot SVG in place of the default Magic Library mark. `LibraryTopBar` supports optional brand props; defaults preserve the normal Home label/mark.
- Category rows use horizontal swipe tracks and wooden separator bars. Covers are intended to sit directly on the bar, with no hover lift/animation.
- Default phone sizing targets approximately 3.5 visible covers per row; the final mobile width calculation is in `src/styles/beta-home.css` and should be checked at the effective viewport.
- Search input is in the fixed, full-width bottom bar above the slogan. Search covers all published books across audience/language and accepts comma/semicolon-separated alternative terms, e.g. `harry, narnia`.
- The slogan is localized through `home.betaSlogan` in `src/locales/en.json` and `src/locales/mm.json`; show only the selected language. Current Myanmar text: `စာပေဖြင့် ဘဝကို မြှင့်တင်ပါ။`
- The feature announcement popup has been removed.

Future release/rollback plan (not implemented yet): user intends to promote BetaHome as the default Home and move the existing default Home to a separate beta/rollback route. Until explicitly requested, keep `/` as-is and `/beta_home` as the comparison route. When this swap is requested, change routes deliberately and preserve a direct route to the previous Home for rollback; do not migrate course data as part of the route swap.

Known current weakness:

- `beta-home.css` has accumulated duplicate/legacy overrides. Check the full cascade before adding more rules; put intended final overrides after older rules or consolidate carefully.
- Browser device emulation has reported `screen.width` 393 while `window.innerWidth` is larger due to device-toolbar scaling. Check actual dimensions before judging the 3.5-cover target.
- Vertical and horizontal shelf scrolling should both work. The horizontal shelf track uses native scrolling; keep `touch-action: pan-x pan-y`/equivalent behavior available for vertical page scrolling over covers.
- Changes to shared `LibraryTopBar` must preserve its defaults so the normal Home branding remains Magic Library.

User visual preferences:

- Main audience is mobile.
- Fill available screen; avoid excess outer margins/padding.
- Show about 3.5 covers at once by default on mobile, and allow horizontal swiping for more.
- Keep recognizable category sections and wooden divider/shelf bars.
- Books should rest directly on the divider, not float/lift.
- Category labels should be visually integrated with their shelf bar.
- Bottom bar should contain a full-width search input above one localized slogan line, anchored to the viewport bottom without covering shelf content.
- Use the selected locale only; never show the English and Myanmar slogan simultaneously.
- Use the plant-pot SVG as the beta header brand mark. Do not use emoji for branding.
- Keep the existing top menu/audience/language controls from `LibraryTopBar`.

### EPUB batch upload

- A moderate chunk approach was selected after both extremes were tested: all-chapter scrolling was too much, while 280-word fragments were too small.
- `injectPageAnchors()` in `src/utils/epubImport.ts` currently uses `targetWords = 400` and `minWords = 200`.
- Anchor density checks in chapter expansion rebalance unusually dense/sparse EPUB anchors; blank ranges are filtered and image-only sections preserved.
- New batch imports use this logic. Existing verified EPUB uploads have not been batch-repaired or migrated.
- Keep real TOC/chapter boundaries and direct EPUB locations. Avoid per-paragraph tiny pages or unbounded one-step chapter lengths.
- EPUB progress is not currently CFI-based; course progress is step-index based. CFI persistence remains future work and was discussed but not implemented.

## Latest verification

- Recent `pnpm run build` succeeded after stacking the full-width bottom search field above the localized slogan and setting the ForYourWisdom beta brand.
- Browser check confirmed beta search for `harry, narnia` returns both series and Myanmar-language Harry Potter titles. It also confirmed the Myanmar slogan and the footer search is full width in its bar.
- The book-to-wooden-bar gap was measured at approximately zero before the latest footer changes.
- Vite emitted an existing CSS warning: unexpected `}` around minified source location 759. It did not block the build. Investigate only if the source changes make it relevant.
- Build also reports the existing large JavaScript chunk warning (>500 KB). Do not refactor unrelated bundles during UI iterations.
- Recent browser screenshots and computed style checks were performed for BetaHome, but the final rendered state should be checked again after future CSS edits.

## Safe next steps

1. Inspect current `BetaHome.tsx`, `LibraryTopBar.tsx`, and the complete `beta-home.css` before editing; avoid adding another duplicate override block.
2. Reproduce at phone and desktop widths; check actual `innerWidth`, capture a screenshot, and verify search, scroll, footer, and brand.
3. Keep beta presentation changes isolated. Check `/` after touching shared components such as `LibraryTopBar`.
4. Run `pnpm exec tsc --noEmit`, focused browser validation, and `pnpm run build`.
5. Do not deploy or rewrite existing course records unless specifically requested.
