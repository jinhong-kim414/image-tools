# ADR 001: Technology Stack

**Date:** 2026-06-13
**Status:** Accepted

## Context

We need a technology stack for a Korean browser-based image utility site with the following constraints:
- All image processing must happen in the browser (no server uploads)
- SEO-friendly static HTML output
- Deployable to Cloudflare Workers Static Assets
- Minimal dependencies
- TypeScript strict mode

## Decision

**Astro 5 (static output)** for the framework.
**Preact** for interactive tool islands.
**Canvas API** for all image processing.
**Web Workers** for heavy/batch operations.

## Rationale

| Alternative | Rejected Because |
|-------------|-----------------|
| Next.js | Server-side features not needed; heavier default bundle |
| SvelteKit | Smaller ecosystem for image processing tooling; team familiarity |
| Pure HTML/JS | No component reuse, no TypeScript integration, no build tooling |
| React (full) | Larger bundle than Preact; Preact is a drop-in with same API |
| Sharp/jimp | Server-side libraries; not usable in browser |
| canvas-npm | Wraps native canvas (not browser Canvas API); not compatible |

## Consequences

- Canvas API is not available in Node during the Astro SSG build. All Canvas code must run inside `client:load` components only.
- Web Workers require a separate entry point. Vite handles this with `new Worker(new URL(...))`.
- Preact components use `class` instead of `className` for HTML attributes (Preact convention).
- `@astrojs/preact` integration handles the JSX transform automatically.
