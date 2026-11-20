# Digital Craftsmanship — redesign release report

> Historical redesign snapshot. The later feature release, current résumé/article status, and email activation instructions are documented in [Connections](CONNECTIONS.md).

**Live:** https://www.maheshkumar.tech/

**Release:** 25 October 2026 · Next.js 16.4.3 / React 19 / TypeScript / Sass / Prisma and MongoDB / Better Auth. The existing CMS, content, routes, media/resume infrastructure, drafts, revision history and contact inbox are preserved.

## Measured outcome

Lighthouse 13.5.0, Edge headless, simulated mobile and desktop presets, measured against the promoted production domain:

| Run                      | Performance | Accessibility | Best Practices | SEO |   LCP |   CLS |    TBT |
| ------------------------ | ----------: | ------------: | -------------: | --: | ----: | ----: | -----: |
| Original mobile baseline |          60 |           100 |             92 |  92 |  3.1s | 0.107 | 2110ms |
| Released mobile          |          90 |           100 |            100 | 100 | 2.4 s |     0 | 310 ms |
| Released desktop         |          99 |           100 |            100 | 100 | 0.6 s |     0 |  20 ms |

These are individual laboratory runs, not field Core Web Vitals or search-ranking guarantees. The original baseline reported a CPU calibration warning; the final runs reported none. Field INP is unavailable; Lighthouse TBT is not INP. Raw reports are saved in ignored local files: `.local/lighthouse-before.json`, `.local/lighthouse-verified-mobile.json`, and `.local/lighthouse-verified-desktop.json`.

## What changed

- An editorial hero explains the work immediately, using the approved portrait and an original connected-system SVG motif. The headline stays visible from first paint; supporting elements use restrained entrance motion.
- Ink/periwinkle/mint dark design and a complete paper/blue light theme, pre-paint system detection, persistent manual preference and system-change support. The CMS keeps its own readable dark controls.
- Local Inter and Space Grotesk through next/font/local, fluid display typography, fine borders, controlled paragraph widths, restrained component radii and consistent focus styles.
- Sticky navigation with active section indication, concise primary links, additional destinations, mobile focus cycling, Escape/outside dismissal, resume access and theme control.
- Large asymmetric project presentation with real screenshots, category/search/grid/list controls, live links and case studies. The homepage starts with three entries per collection; all entries can be expanded. Deduplication remains active.
- Technology-specific evidence links match documented project stacks, without percentages or unsupported proficiency ratings. All six areas remain expandable/filterable; frontend, backend and cloud start visible on the homepage.
- A chronological journey distinguishes academic study, independent work and current learning. Employment, credentials and articles are never invented.
- Shared public styling refreshes About, Education, Side Hustles, Socials, Resume, Contact and the footer while retaining their CMS layouts and URLs.
- Case studies support optional objectives, audience, contribution, architecture, design process, implementation challenges, verified results, learning and future improvements. Empty fields stay hidden.
- Article publishing retains the existing safe Markdown CMS structure, with a table of contents and code-copy actions. Empty writing/credential collections leave navigation and the sitemap and receive noindex until populated.
- Person/ProfilePage/WebSite and CreativeWork structured data, canonical metadata, social previews, generated Open Graph artwork, monogram icons, a true 404, sitemap and robots rules.
- Native browser animations replace Motion and unused WebGL. Public display helpers are separate from CMS validation. Homepage form libraries load near the contact section; the dedicated contact page retains its server-rendered form.
- Next.js and Zod received compatible security patches. Production dependency audit reports **zero production vulnerabilities**; development-tool advisories remain and were not force-upgraded.

## Validation

| Check                 | Result                                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| TypeScript            | Passed locally and in the Vercel production build                                                                |
| ESLint                | Passed with no errors or warnings on final source                                                                |
| Unit tests            | **30 passed**, 6 files                                                                                           |
| Release browser tests | **4 passed** on the final staged build                                                                           |
| Production build      | **Passed**: Next compiled successfully, TypeScript completed, optimized output built                             |
| Route checks          | **38 routes checked**, including 21 case studies, 12 CMS pages, sitemap, robots, Open Graph image and a real 404 |
| Project links         | **21/21 returned HTTP 200** after retrying initial network timeouts                                              |
| Images                | No missing project screenshot files; visible images checked in browser                                           |
| Contact               | Browser validation → POST **201** → MongoDB row → authenticated inbox confirmed; test message removed            |
| Admin                 | Login, published homepage save and clean editor close confirmed; no false unsaved-changes warning                |
| Security              | **0 production dependency vulnerabilities** after patches                                                        |

The browser suite covers 320, 375, 390, 430, 768, 1024, 1440 and 1920px homepage widths, overflow, dark/light persistence, keyboard/mobile navigation, reduced motion, collection expansion, deferred form loading, project search/case-study links, skill evidence, metadata and CMS input contrast under a light system preference. Axe scans include WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA on the mobile homepage and Home/Skills/Education/Contact routes. These checks support the accessibility target; they do not constitute a full manual conformance certification.

Actual validation commands included:

```powershell
npm run lint
npm run typecheck
npm test
$env:CRAFT_TEST_URL = '<verified-staged-deployment-url>'
npm run test:portfolio
npm run build
```

The successful production build ran on Vercel. A local build was stopped while Prisma generation stalled under host memory pressure. One diagnostic TypeScript attempt with a restricted 256MB heap exhausted that limit; the 640MB rerun and Vercel TypeScript build passed. The historical isolated local-fixture/security E2E suite was not run against production.

## Source inventory

Created:

- `src/styles/_foundation.scss`, `src/styles/tokens.scss`
- `src/components/craft/craft-hero.tsx`, `craft-hero.module.scss`, `journey.tsx`, `journey.module.scss`, `project-gallery.module.scss`, `public-surface.module.scss`
- `src/components/navigation/navigation.module.scss`
- `src/components/code-copy.tsx`, `deferred-contact-form.tsx`
- `src/lib/color-scheme.ts`, `public-sections.ts`, `skill-evidence.ts`, `entry-data.ts`, `contact-validation.ts`
- `src/app/opengraph-image.tsx`, `icon.svg`, `favicon.ico`
- `eslint.config.mjs`, `playwright.craft.config.ts`
- `tests/unit/craft.test.ts`, `tests/e2e/craft.spec.ts`, this report

Updated:

- Public composition and motion: `portfolio.tsx`, `portfolio-sections.tsx`, `appearance.tsx`, `navigation.tsx`, `theme-toggle.tsx`, `motion-system.tsx`, `motion-preferences.tsx`, `site-footer.tsx`
- Projects/skills/pages: `project-gallery.tsx`, `project-detail.tsx`, `skill-explorer.tsx`, `discovery-page.tsx`, `homepage-pages.tsx`, `professional-page.tsx`, `professional-sections.tsx`, `article-content.tsx`, `contact-form.tsx`
- Lightweight data imports in `article-page.tsx`, `education-journey.tsx`, `custom-page.tsx`, `portfolio-directory.tsx`, `writing-list.tsx`, `project-collections.tsx`, `public-frame.tsx`
- Data/publishing: `src/lib/registry.ts`, `content.ts`, `site-navigation.ts`, `project-presentation.ts`
- Root layout/page, dynamic project/page routes, sitemap, not-found page, admin login, admin shell and media-manager image rendering
- `next.config.ts`, `package.json`, `package-lock.json`, `README.md`, historical application/visual E2E assertions

Removed unused `orb.tsx` and `hero-visual.tsx`; removed the old editorial-home stylesheet import; removed Three.js, React Three Fiber/Drei, Motion and Three types. Legacy CMS-compatible styling remains for existing layouts; future migrations can move it into modules incrementally.

## Publishing, release and rollback

Project: `portfolio-v2` · Vercel scope: `mahesh123-pros-projects`.

Verified release: `portfolio-v2-2xca8e4gm-mahesh123-pros-projects.vercel.app` · `dpl_8vbMxS2zFZ7oCeVHUwa3iXtcQ7db`. Promoted to **https://www.maheshkumar.tech/** after staged checks.

Homepage, settings, animation and contact content were updated with revision snapshots and audit records. No project record was added, removed or duplicated during this redesign. The default preloader is off to avoid delaying content; its optional CMS controls remain.

For future releases, with an authenticated Vercel CLI and configured environment:

```powershell
npm ci
npm run lint
npm run typecheck
npm test
npm run build
vercel deploy --prod --skip-domain --yes --scope mahesh123-pros-projects
# Test the generated URL, then promote that exact build:
vercel promote <verified-deployment-url> --yes --scope mahesh123-pros-projects
```

Use authenticated access for protected staging URLs; do not disable deployment protection for testing. Roll back by promoting a previously verified deployment. CMS content revisions are independent of code releases; restore and republish through the CMS if needed. Do not reseed/reset the production database during release. Environment files, auth/bypass data, QA snapshots and raw reports remain ignored and excluded from deployment.

## Remaining content/service limits

- No active verified PDF resume: the real resume page can be viewed/printed; upload and activate a genuine PDF to enable download links.
- No published articles, certifications or employment entries: the CMS publishing structure is ready; empty collections are not advertised.
- Media uploads require S3-compatible storage configuration. Existing static project/portrait images work.
- Contact messages persist in the admin inbox; server email delivery is not configured. Validation, honeypot and public API rate limiting remain active; optional CAPTCHA is unconfigured.
- Public project-link checks verify entry pages. Protected project workflows and usage/outcome claims are not inferred from screenshots.
- ESLint 9 is retained for Next lint-plugin peer compatibility; npm marks that development-tool version deprecated. Existing development dependency advisories remain.

## Initial audit and direction

## Baseline / 25 October 2026

Next.js 16.4 App Router, React 19, TypeScript, Sass, Motion, Prisma/MongoDB, Better Auth, Zod and an authenticated publishing CMS. Public content is database-driven; publishing, revisions, media, and contact-to-inbox flows are working and must remain intact.

The content inventory contains 21 published projects, 31 skills in six categories, twelve CMS pages, one confirmed education entry and four social profiles. There are no published employment roles, certifications or articles and no active PDF resume. Existing case-study and CMS URLs remain canonical. No new claims, credentials or testimonials should be inferred from the design brief.

### Findings

- Repeated redesigns have accumulated global styling layers and duplicated typography overrides.
- The hero leads with a name rather than explaining the work. Its many labels, large portrait, ticker and preloader compete for attention.
- A fresh desktop browser trace observed LCP 2.656s and CLS 0.131. These are one-run lab observations, not field Core Web Vitals. Lighthouse is being measured separately.
- The first-visit preloader hides the main landmark and heading from the accessibility tree while active. Remove the delay from the default experience.
- Light mode is applied after hydration, does not initially follow system preference, and does not subscribe to system changes.
- Skills show context but lack technology-specific links to actual published projects.
- The public navigation advertises empty writing and credential pages. Keep their URLs and CMS capabilities, but remove empty destinations from navigation until content exists.
- Global metadata still contains the original “Orbital” fallback. Project pages lack CreativeWork structured data; publicContent/project fetching can be deduplicated per request.
- Unused procedural 3D components and their dependencies remain. They are not part of the visible portfolio and should be removed rather than reintroduced.
- The README describes the previous WebGL hero. Update it with the actual architecture and measured release checks.

## Creative direction

Digital Craftsmanship: ink (#08090D), quiet surfaces (#101218), elevated panels (#171A22), periwinkle (#8B9DFF), mint (#67E8D5). Light mode uses paper (#FAFAFC), dark ink (#151821), secondary text (#596171), and blue (#5267DC). Custom CMS accents remain available. Borders and an original connected-system motif establish depth without neon decoration.

Space Grotesk for display and Inter for reading, locally loaded through next/font with preload and swap. Technical labels use a system monospace stack. Fluid sizes, 65-character prose widths, deliberate asymmetry, compact 8–14px component radii and large negative space replace uniform rounded cards.

## Architecture and sequence

1. Central public-theme tokens, component SCSS Modules and pre-paint system/manual theme selection.
2. Server-rendered signature hero using the approved portrait and a lightweight architectural SVG; accessible sticky navigation.
3. Editorial project gallery, evidence-linked skill explorer, optional populated case-study fields and factual metadata.
4. Shared secondary-page styling; a maintainable article table of contents and code-copy controls without fabricating articles.
5. SEO and font/image optimization; remove unused WebGL dependencies; preserve native scrolling and reduced-motion support.
6. TypeScript, unit/regression tests, production build, browser flows, all requested viewport widths, both themes, links/images, admin editing and a real contact-to-inbox test.
7. Lighthouse measurements before/after and a live release smoke check. Report actual scores and limitations rather than promising targets.

## Scope boundaries

Existing content remains editable in admin. No identity-provider migration, external analytics, AI assistant, fabricated PDF, client testimonials, new production credentials or expensive 3D scenes. Content-only previews do not establish authenticated workflow health. A printable resume is available while no PDF has been uploaded.

## Decisions from verification

Performance work was retained only when it preserved usability: an experimental offscreen rendering rule was removed after a mobile scan exposed an overlapping link. Accessible names were corrected to include visible labels, and the regression suite was expanded to cover WCAG 2.1 A explicitly. No scroll hijacking, heavy 3D, fabricated content or fake form success was introduced.
