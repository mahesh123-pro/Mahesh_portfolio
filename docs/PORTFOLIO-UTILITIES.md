# Profile overview, activity and content health

## Public features

`/overview` provides a concise professional overview using published profile, education, experience and project records. It highlights up to six selected projects and the technologies actually listed in public project documentation. Résumé and contact actions remain connected to the existing website. The existing print button opens the browser print dialog, where visitors can print or save this HTML overview as PDF. This is separate from downloading the original résumé.

The print stylesheet hides navigation, the footer, intro overlay and action controls, uses a white background and keeps project entries together where practical. Experience sections are omitted when no professional experience is published. No qualifications, employment, certifications or success metrics were invented.

`/activity` shows a chronological record built from published article dates and explicit project `checkedAt` dates. The latter are labeled **Public preview checked**, not product launches. Visitors can filter writing and project previews. Invalid dates and drafts are excluded. Updating a project check date or publishing an article in the CMS updates this page automatically.

Both pages are discoverable under More and in the sitemap. The homepage offers a direct quick-profile-overview link. Anonymous aggregate pageview handling accepts the two new paths while continuing to exclude query strings.

## Private administration

**Admin → Content health** (`/admin/health`) requires the existing administrator session. It reviews published project descriptions, preview references, HTTPS links, documented stack, contribution, scope and repeated family/repository/live-site references. It also checks required article fields, media-library references and whether an active résumé version is configured.

The checks are read-only. They do not publish, delete or modify content, perform external network probes, verify product workflows or validate screenshot files on the CDN. Review links open the relevant CMS collection. Counts describe only these checks and do not imply overall website correctness.

## Source

- `src/app/overview/page.tsx`, `src/app/activity/page.tsx`
- `src/components/portfolio-overview.module.scss`
- `src/app/admin/(workspace)/health/page.tsx`
- `src/lib/portfolio-activity.ts`, `src/lib/portfolio-health.ts`
- Navigation, homepage quick link, admin sidebar, sitemap and aggregate analytics rules
- `tests/unit/portfolio-utilities.test.ts`, `tests/e2e/portfolio-utilities.spec.ts`

No schema changes, new credentials or dependencies are required.

## Verification

TypeScript, full ESLint, all 47 unit tests and the production build passed. Three browser checks passed for public responsiveness and Axe accessibility in both themes, print styling, timeline filters and authenticated content-health access. Desktop/mobile, print and private-admin screenshots were visually reviewed. An empty education date line found during review was removed; the date remains omitted until supplied in the CMS. No new performance score is claimed.

Final release: `portfolio-v2-4cg35n330-mahesh123-pros-projects.vercel.app` (`dpl_5wrG1QoLQL513usHBcrb6G3Q1cC8`).
