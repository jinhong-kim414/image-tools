# Implementation Plan

## Phase 1 — Project Scaffold (Current)

### Goal
Working Astro project with all configuration, shared components, and 3 core tools.

### Files to Create

**Configuration**
- `package.json` — scripts, dependencies
- `astro.config.mjs` — Astro + Preact + sitemap, static output
- `tsconfig.json` — strict TypeScript, Preact JSX
- `vitest.config.ts` — unit test setup
- `playwright.config.ts` — e2e test setup
- `eslint.config.js` — ESLint v9 flat config
- `.prettierrc` — formatting rules
- `.gitignore` — ignore dist, node_modules, .env
- `wrangler.jsonc` — Cloudflare Workers Static Assets
- `.env.example` — documented env vars

**Core Library**
- `src/config.ts` — file limits, format lists (configurable)
- `src/data/tools.ts` — tool metadata registry
- `src/data/presets.ts` — image size presets
- `src/lib/image/types.ts` — shared image types
- `src/lib/image/resize.ts` — Canvas resize + aspect ratio
- `src/lib/image/compress.ts` — quality-based compression
- `src/lib/image/convert.ts` — format conversion
- `src/lib/image/crop.ts` — crop region extraction
- `src/lib/image/rotate.ts` — rotation and flip
- `src/lib/image/metadata.ts` — metadata stripping
- `src/lib/image/index.ts` — barrel export
- `src/lib/validation/file.ts` — type/size validation
- `src/lib/download/index.ts` — filename generation, download trigger
- `src/workers/image-processor.ts` — Web Worker for heavy ops

**Shared Components**
- `src/components/common/Layout.astro` — HTML shell, SEO head
- `src/components/common/Header.astro` — nav, logo
- `src/components/common/Footer.astro` — links, privacy note
- `src/components/common/Breadcrumb.astro` — breadcrumb + JSON-LD
- `src/components/common/AdSlot.astro` — placeholder ad slot
- `src/components/common/ToolCard.astro` — tool grid card
- `src/components/tools/shared/FileDropzone.tsx` — drag-and-drop + picker
- `src/components/tools/shared/ImagePreview.tsx` — before/after comparison
- `src/components/tools/shared/DownloadButton.tsx` — download action

**Tool Components**
- `src/components/tools/ImageCompressor.tsx`
- `src/components/tools/ImageResizer.tsx`
- `src/components/tools/ImageConverter.tsx`
- `src/components/tools/ImageCropper.tsx`
- `src/components/tools/ImageRotator.tsx`
- `src/components/tools/MetadataRemover.tsx`
- `src/components/tools/BatchResizer.tsx`
- `src/components/tools/BatchRenamer.tsx`

**Pages**
- `src/pages/index.astro`
- `src/pages/image-compress.astro`
- `src/pages/image-resize.astro`
- `src/pages/image-convert.astro`
- `src/pages/image-crop.astro`
- `src/pages/image-rotate.astro`
- `src/pages/remove-metadata.astro`
- `src/pages/batch-resize.astro`
- `src/pages/batch-rename.astro`
- `src/pages/guides/index.astro`
- `src/pages/about.astro`
- `src/pages/privacy.astro`
- `src/pages/terms.astro`
- `src/pages/contact.astro`
- `src/pages/404.astro`

**Styles**
- `src/styles/global.css`
- `src/styles/tools.css`

**Public**
- `public/robots.txt`
- `public/favicon.svg`

**Tests**
- `tests/unit/image/resize.test.ts`
- `tests/unit/image/compress.test.ts`
- `tests/unit/validation/file.test.ts`
- `tests/unit/download/index.test.ts`
- `tests/e2e/home.spec.ts`
- `tests/e2e/seo.spec.ts`
- `tests/e2e/image-compress.spec.ts`

### Expected Outcome
- `pnpm install` succeeds
- `pnpm check` (typecheck + lint + test + build) succeeds
- All 8 tool pages render correctly
- Unit tests pass for pure functions
- E2E tests verify page metadata and basic tool flow

## Phase 2 — Content and Polish

- Guide articles for each tool
- Korean SNS/document size presets UI
- MVP UI refresh for the home page, shared tool flow, and mobile layout
- Performance profiling (bundle size, LCP)
- Accessibility audit (keyboard nav, ARIA)

### Current Task: MVP UI Refresh

Expected behavior:
- Keep existing routes, SEO metadata, ad slots, and browser-only image processing unchanged.
- Present a brighter free-tool UI with a 1200px content width, white cards, a single blue accent, consistent spacing, and 44px minimum controls.
- Make the upload -> option setup -> processing -> result -> download flow visually clear across shared tool components.
- Prevent mobile horizontal overflow and keep buttons, inputs, previews, and file rows usable on small screens.

## Phase 3 — AdSense and Growth

- AdSense approval process
- Replace `AdSlot` placeholders with real scripts
- English localization (optional)
- Analytics integration (privacy-safe, no image data)

## Known Constraints

- Canvas API unavailable during Astro SSG build — all Canvas code must be inside `client:load` components only.
- `toBlob` for PNG ignores quality param — handled in compress.ts.
- Web Worker bundle size: Vite handles worker as separate chunk via `new Worker(new URL(...))`.
- Cloudflare free tier: 100k requests/day, 10ms CPU per request (static assets have no CPU limit).
