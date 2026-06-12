# Architecture

## Overview

Static site with browser-only image processing. No server uploads, no database.

```
Browser
  └── Astro (SSG → static HTML)
       ├── Astro pages (pre-rendered, SEO-ready HTML)
       └── Preact islands (client:load, interactive tools)
            ├── Canvas API (image processing)
            └── Web Worker (batch/heavy processing)
```

## Technology Decisions

| Concern               | Choice                          | Reason                                    |
| --------------------- | ------------------------------- | ----------------------------------------- |
| Framework             | Astro 5 (static output)         | Zero JS by default, SEO-friendly HTML     |
| Interactive UI        | Preact islands                  | Minimal bundle, React-compatible API      |
| Image processing      | Canvas API                      | Built-in, no dependency                   |
| Heavy processing      | Web Worker                      | Offload from main thread                  |
| Unit tests            | Vitest                          | Vite-native, fast                         |
| E2E tests             | Playwright                      | Real browser, cross-platform              |
| Deployment            | Cloudflare Workers Static Assets| Global CDN, free tier                     |
| Package manager       | pnpm                            | Faster installs, disk efficient           |

## Directory Structure

```
src/
├── pages/             # Astro route pages (one file = one URL)
├── components/
│   ├── common/        # Layout, Header, Footer, AdSlot, Breadcrumb
│   └── tools/         # Interactive tool components (Preact)
│       └── shared/    # FileDropzone, ImagePreview, DownloadButton
├── lib/
│   ├── image/         # Pure image processing functions (Canvas API)
│   ├── validation/    # File type and size validation
│   └── download/      # Filename generation and download helpers
├── workers/           # Web Worker scripts
├── data/
│   ├── tools.ts       # Tool metadata, routes, descriptions
│   └── presets.ts     # Image size presets (SNS, documents, etc.)
├── content/guides/    # Guide articles
└── styles/            # Global CSS and shared styles
```

## Data Flow

```
User drops file
    → FileDropzone validates (type, size)
    → Tool state: fileSelected
    → User adjusts options
    → User clicks process
    → Tool state: processing
    → lib/image/* runs Canvas operations
    → Tool state: complete
    → ImagePreview shows before/after
    → User downloads result
    → Object URL revoked
    → User resets → Tool state: idle
```

## State Machine

Every tool uses a discriminated union:

```typescript
type ToolState =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File; previewUrl: string }
  | { status: 'processing' }
  | { status: 'complete'; result: ProcessedImage; resultUrl: string }
  | { status: 'error'; message: string };
```

## Memory Management

- `URL.createObjectURL` → always paired with `URL.revokeObjectURL`
- Object URLs revoked: on reset, on new file selection, on component unmount
- Canvas elements created per operation, not cached
- Worker terminated after batch completes

## SEO Strategy

- All tool pages are static HTML (no client-side routing)
- Each page has unique `<title>`, `<meta description>`, canonical URL
- Astro sitemap integration generates `sitemap.xml` automatically
- Breadcrumbs with JSON-LD structured data on each page
- `robots.txt` with sitemap reference

## Ad Placement

`<AdSlot>` is a placeholder component with no actual ad scripts.
Real scripts added only after AdSense approval.
Slots placed between content sections, never inside tool UI.

## Deployment

```
pnpm build → dist/
wrangler deploy → Cloudflare Workers Static Assets
```

`wrangler.jsonc` points `assets.directory` to `./dist`.
No server-side logic required.
