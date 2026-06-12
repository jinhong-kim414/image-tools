# Project Specification

## 1. Product

A Korean browser-based image utility website that allows users to process images without uploading files to a server.

## 2. Product Goal

Provide fast, simple, private, and mobile-friendly image tools that work directly in the browser.

The first version should be deployable as a static website on Cloudflare Workers Static Assets.

## 3. Target Users

* Office workers reducing image attachment sizes
* Students preparing assignments
* Bloggers creating thumbnails
* Online sellers adjusting product images
* Job seekers preparing profile images
* Users converting JPG, PNG, and WebP files
* Mobile users who need a quick one-time image tool

## 4. Core Value Proposition

* No sign-up
* No server upload
* No installation
* Fast browser processing
* Clear Korean instructions
* Mobile support
* Free basic usage

## 5. MVP Routes

| Route              | Purpose                       | MVP      |
| ------------------ | ----------------------------- | -------- |
| `/`                | Home and tool directory       | Required |
| `/image-compress`  | Reduce image file size        | Required |
| `/image-resize`    | Change image width and height | Required |
| `/image-convert`   | Convert JPG, PNG, and WebP    | Required |
| `/image-crop`      | Crop an image                 | Required |
| `/image-rotate`    | Rotate and flip an image      | Required |
| `/remove-metadata` | Remove image metadata         | Required |
| `/batch-resize`    | Resize multiple images        | Required |
| `/batch-rename`    | Rename multiple image files   | Required |
| `/guides`          | Guide index                   | Required |
| `/about`           | Site information              | Required |
| `/privacy`         | Privacy policy                | Required |
| `/terms`           | Terms of use                  | Required |
| `/contact`         | Contact information           | Required |

## 6. Functional Requirements

### File Selection

* Support drag and drop.
* Support standard file selection.
* Display filename, dimensions, type, and file size.
* Reject unsupported formats with a clear message.
* Prevent duplicate file selection when appropriate.

### Image Processing

* Preserve the requested aspect ratio.
* Allow exact width and height input.
* Allow percentage-based resizing.
* Allow quality adjustment for supported formats.
* Display processing progress.
* Display original and output file sizes.
* Allow individual and batch downloads.
* Allow the user to restart without refreshing the page.

### Privacy

* Images must be processed locally.
* Images must not be uploaded.
* Image content, filenames, dimensions, and metadata must not be sent to analytics.
* Temporary browser resources must be released after processing.

## 7. Non-Goals

The MVP will not include:

* User accounts
* Cloud file storage
* Payment
* Server-side image processing
* AI background removal
* AI image enhancement
* Social feed
* User-generated public galleries
* Mobile application
* Browser extension

## 8. Content Requirements

Every tool page must include:

* A working tool
* A concise description
* Step-by-step instructions
* Supported formats
* Practical examples
* Privacy explanation
* Limitations
* Frequently asked questions
* Related tools

Content must be specific to the tool. Do not duplicate the same paragraphs across every page.

## 9. SEO Requirements

* Static HTML output
* Unique metadata for every page
* Canonical URLs
* sitemap.xml
* robots.txt
* Semantic headings
* Internal links
* Breadcrumbs
* Descriptive URL paths
* Mobile-friendly layout
* Accessible controls

## 10. Advertisement Requirements

The initial release will contain advertisement placeholders only.

Ads must not interfere with file selection, processing, preview, or download actions.

Recommended candidate locations:

* Between introductory content and the tool
* After the completed tool section
* Between guide sections
* At the end of long informational pages

Prohibited candidate locations:

* Inside the drag-and-drop area
* Immediately beside the download button
* Between output files in a batch result
* Inside processing progress UI
* Inside navigation menus

## 11. Performance Goals

* Initial pages should load with minimal client-side JavaScript.
* Tool JavaScript should load only on tool pages.
* Image processing should not block the interface unnecessarily.
* Large files should produce clear warnings.
* Repeated processing should not continuously increase memory use.

## 12. Quality Gates

A feature is complete only when:

* TypeScript passes
* Lint passes
* Unit tests pass
* Build passes
* Relevant Playwright tests pass
* Mobile layout is checked
* Error states are implemented
* Documentation is updated

## 13. Deployment

* Source control: GitHub
* Production platform: Cloudflare Workers Static Assets
* Production branch: `main`
* Preview environment: feature branch or pull request build
* Build command: `pnpm build`
* Deploy command: `pnpm deploy`
* Static output directory: `dist`

## 14. Roadmap

### Phase 1

* Project scaffold
* Shared layout
* Tool registry
* Image compressor
* Image resizer
* Image converter
* Legal pages
* CI and Cloudflare deployment

### Phase 2

* Crop
* Rotate and flip
* Metadata removal
* Batch resizing
* Batch rename
* Guide content
* Search and category navigation

### Phase 3

* Korean image size presets
* Platform-specific presets
* Image joining
* Specific file size targeting
* Optional English localization
* AdSense integration after approval

## 15. Success Indicators

Track the following without collecting image or filename data:

* Tool page visits
* Tool start events
* Successful completion events
* Error categories
* Related tool navigation
* Returning visitors
* Search landing pages
* Mobile and desktop usage

Do not send image dimensions, file sizes, filenames, metadata, or image content to analytics.
