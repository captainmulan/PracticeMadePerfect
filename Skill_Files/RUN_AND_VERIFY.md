# Run and Verify

## Environment

- Windows workspace: `C:\Users\65966\PracticeMadePerfect`
- Package manager: pnpm is used in recent local commands; root README also documents npm.
- Dev server command: `pnpm exec vite --host 127.0.0.1 --port 4173`
- Local URL: `http://localhost:4173`
- Beta page: `http://localhost:4173/beta_home`
- Admin page: `http://localhost:4173/admin`

If port 4173 is already occupied, use another port and open that URL. Do not kill unrelated terminal processes without checking ownership.

## Common commands

```powershell
pnpm install
pnpm exec vite --host 127.0.0.1 --port 4173
pnpm exec tsc --noEmit
pnpm run build
```

Focused EPUB regression test:

```powershell
pnpm exec playwright test test-epub-batch-metadata.spec.ts --project=chromium --reporter=line
```

The Playwright config expects a Vite server at `http://localhost:4175`. Start it first if the config's web server is not configured:

```powershell
pnpm exec vite --host 127.0.0.1 --port 4175
```

## Browser review checklist

For beta-only UI:

- Test a normal mobile viewport, such as 393x852 CSS pixels, and a desktop viewport.
- Confirm the requested device emulation viewport is really active (`window.innerWidth`, `window.innerHeight`); browser device toolbar zoom can make the effective width differ.
- Check horizontal swipe rows, 4-5 visible covers, category names, books resting on the wooden board, and no clipped cover title.
- Inspect bottom ribbon and any pot artwork for clipping. Avoid emoji icons.
- Open `/` and confirm no beta-only selectors or content appear there.
- Check the console for runtime errors and image failures.

For EPUB batch import:

- Use the Admin uploader's Multiple EPUBs mode; do not write a custom batch importer.
- Preview novels, comic EPUBs, a TOC-rich book, and a long-section book.
- Confirm the page/step count is moderate, no blank pages are created, and next-page/chapter navigation opens the expected location.
- Test the saved new book at `/courses/<book-id>` on phone and desktop widths.
- Do not modify existing verified EPUB books for this check.

## Build notes

A successful production build currently reports two non-blocking warnings:

- CSS minifier warning: unexpected `}` near generated stdin line 759.
- A JavaScript chunk is larger than 500 KB.

Mention these if a build succeeds with warnings; do not claim a warning-free build unless verified.
