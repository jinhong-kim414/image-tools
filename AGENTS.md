# AGENTS.md

## 1. Project Overview

This repository contains a Korean browser-based image utility website.

The product provides image compression, resizing, cropping, format conversion, metadata removal, and batch image processing.

All user files must be processed locally in the browser. User images must never be uploaded to a server.

## 2. Source of Truth

Before modifying code, read the following files in order:

1. AGENTS.md
2. docs/PROJECT_SPEC.md
3. docs/ARCHITECTURE.md
4. docs/ROADMAP.md
5. docs/SEO_GUIDE.md
6. docs/ADSENSE_GUIDE.md
7. The relevant source files and tests

When implementation and documentation disagree, do not silently choose one. Update the outdated documentation or clearly report the conflict.

## 3. Required Workflow

Before starting a non-trivial task:

1. Inspect the repository.
2. Identify affected files.
3. Write or update docs/IMPLEMENTATION_PLAN.md.
4. Describe the expected behavior.
5. Implement the smallest complete change.
6. Add or update tests.
7. Run the quality checks.
8. Update documentation.
9. Summarize changed files and test results.

Do not claim that a task is complete unless the relevant tests and build have passed.

## 4. Technology Rules

* Use Astro for static pages.
* Use TypeScript with strict mode.
* Use client-side components only where interactivity is required.
* Prefer Preact for interactive islands.
* Use browser APIs before adding third-party dependencies.
* Use Canvas API or Web Worker for image processing.
* Use pnpm as the package manager.
* Use Vitest for unit tests.
* Use Playwright for end-to-end tests.
* Deploy with Cloudflare Workers Static Assets.

Do not introduce a database, authentication system, server upload API, or server-side image processing without an approved architecture decision.

## 5. Code Organization

* `src/pages`: route-level Astro pages
* `src/components/common`: reusable presentation components
* `src/components/tools`: interactive image tool components
* `src/lib/image`: pure image processing functions
* `src/lib/validation`: input and file validation
* `src/lib/download`: download and filename helpers
* `src/data/tools.ts`: tool metadata and navigation data
* `src/data/presets.ts`: image size presets
* `src/content/guides`: user-facing guides
* `src/workers`: Web Worker code
* `tests/unit`: unit tests
* `tests/e2e`: browser tests

Do not place business logic directly inside Astro pages.

Shared processing logic must be extracted into testable functions.

## 6. TypeScript Rules

* Do not use `any`.
* Prefer explicit return types for shared functions.
* Validate unknown external values before use.
* Use discriminated unions for processing states.
* Avoid non-null assertions unless the value is provably present.
* Keep UI types separate from image processing types.

## 7. Browser File Safety

* Never upload user images.
* Never send filenames or image metadata to analytics.
* Revoke temporary Object URLs.
* Release Canvas and Worker resources after use.
* Handle unsupported files gracefully.
* Apply configurable file count and file size limits.
* Show a clear message when browser memory is insufficient.
* Do not preserve metadata unless the feature explicitly requires it.

## 8. UI Requirements

Every tool must support:

* Drag and drop
* File picker
* Keyboard operation
* Mobile layout
* Processing state
* Error state
* Result preview
* Download action
* Reset action

Do not place ads, promotional cards, or unrelated links inside the primary processing flow.

## 9. SEO Requirements

Each indexable tool page must have:

* Unique title
* Unique description
* Canonical URL
* Exactly one primary H1
* Static explanatory content
* Usage instructions
* Supported formats
* FAQ
* Related tool links
* Breadcrumbs

Do not create indexable pages that do not provide a working tool or distinct user value.

Do not use URL fragments as separate indexable tool routes.

## 10. AdSense Requirements

Actual advertisement scripts must not be added until configuration values are provided.

Use a reusable `AdSlot` component.

Ad slots must be visually distinct from:

* Upload controls
* Processing buttons
* Download buttons
* Navigation
* Result cards
* File lists

Do not label ads as downloads, recommendations, resources, or related tools.

## 11. Git Rules

* Never work directly on `main`.
* Use one branch per feature or fix.
* Use Conventional Commits.
* Keep commits focused.
* Do not combine unrelated refactoring and features.
* Do not commit generated `dist` files.
* Do not commit secrets or local environment files.
* Update CHANGELOG.md for user-visible changes.

Recommended branch prefixes:

* `feature/`
* `fix/`
* `content/`
* `refactor/`
* `test/`
* `chore/`

## 12. Required Commands

Run the relevant commands before completion:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

For normal feature work, run:

```bash
pnpm check
```

If a command cannot be run, report the exact command and reason.

## 13. Dependency Policy

Before adding a dependency:

1. Verify that the browser API cannot reasonably solve the problem.
2. Check bundle size and maintenance status.
3. Explain why the dependency is needed.
4. Add only the smallest required package.
5. Add tests for the behavior that depends on it.

Do not add multiple libraries that solve the same problem.

## 14. Documentation Policy

Update documentation whenever any of the following changes:

* Project structure
* Build command
* Deployment process
* Environment variable
* Tool behavior
* Supported format
* File limit
* Privacy behavior
* Analytics behavior
* Advertisement placement

Major architectural decisions must be documented in `docs/decisions`.

## 15. Completion Report

At the end of each task, report:

1. Summary of the implementation
2. Files created
3. Files modified
4. Tests added
5. Commands executed
6. Test and build results
7. Known limitations
8. Recommended next task
