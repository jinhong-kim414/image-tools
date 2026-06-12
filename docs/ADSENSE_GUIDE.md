# AdSense Guide

## Current State

Ad scripts are NOT added yet. All ad positions use the `<AdSlot>` placeholder component.
Real scripts will be added after AdSense approval.

## AdSlot Component Usage

```astro
---
import AdSlot from '../components/common/AdSlot.astro';
---

<AdSlot id="tool-page-after-intro" label="광고" />
```

The `id` prop identifies the slot position for when real ad unit IDs are configured.

## Approved Placement Positions

### Tool Pages

| Position | ID | Description |
|----------|-----|-------------|
| After intro paragraph, before tool | `tool-before` | Between explanatory text and the interactive tool |
| After tool, before FAQ | `tool-after` | After download/results section |

### Guide Pages

| Position | ID | Description |
|----------|-----|-------------|
| After first section | `guide-mid` | Mid-article placement |
| After article content | `guide-end` | End of article |

### Home Page

| Position | ID | Description |
|----------|-----|-------------|
| After tool grid | `home-after-grid` | Below the tool cards |

## Prohibited Positions

Never place `<AdSlot>` inside:

- The drag-and-drop area
- Between the process button and results
- Between individual file results in a batch list
- Navigation menus
- The download button area
- Any processing progress UI

## Visual Separation Requirements

Ad slots must have:
- Clear "광고" label
- Distinct background color (light gray `#f8f8f8`)
- 16px+ margin from adjacent tool UI elements
- No styling that could be confused with download buttons or tool cards

## Activation Process

1. Apply to Google AdSense with the live site URL
2. Add AdSense verification meta tag to `Layout.astro` (provided by Google)
3. Wait for approval (typically 1–4 weeks)
4. Replace `<AdSlot>` placeholder rendering with actual `<ins class="adsbygoogle">` tags
5. Add the AdSense auto-ads script to `Layout.astro`
6. Configure individual slot IDs in `src/config.ts`

## Policy Compliance

- Never label ad slots as content, downloads, resources, or related tools
- Maintain clear visual separation between ads and functional UI
- Comply with Google's placement policies: https://support.google.com/adsense/answer/1346295
- Images are processed locally — no image data sent to ad networks
