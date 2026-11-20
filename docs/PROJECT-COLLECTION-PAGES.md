# Project collections and architecture notes

Three additional public routes use the existing CMS records:

- `/client-work`: published projects classified Client or Business.
- `/personal-projects`: published Personal projects; records without a collection use the existing Personal default.
- `/architecture`: published project architecture summaries, valid architecture layers and authored engineering decisions. Technologies alone do not generate architecture claims.

Collections reuse the existing project gallery, real screenshot sources, filters, bookmarks and case-study links. Duplicate product families are grouped using the established `uniqueProjects` helper. Architecture notes link to full case studies, provide jump links and use keyboard-accessible native disclosure controls for decisions. No client names, testimonials, outcomes or technical details have been invented.

Edit content in **Admin → Projects**. Set **Project collection** for collection membership. Use **Technical architecture**, **Architecture layers** (`Layer | Responsibility | Technology`) and **Engineering decisions** (`Decision | Reason`) to update architecture notes. Publish the record to expose changes. Drafts are excluded. No migration, new service or credentials are needed.

All three routes have unique metadata, canonical URLs, sitemap entries, More-menu links and links from the exploration navigation. Existing routes remain available. The pages inherit the current theme, motion preferences, native transitions and footer. Styles remain in small Sass modules; the collection wrapper and architecture page are server components.

Validation commands:

```powershell
node --max-old-space-size=640 --v8-pool-size=1 node_modules/typescript/bin/tsc --noEmit
node --max-old-space-size=512 --v8-pool-size=1 node_modules/eslint/bin/eslint.js src tests/unit
node --max-old-space-size=256 --v8-pool-size=1 node_modules/vitest/vitest.mjs run
node --max-old-space-size=256 --v8-pool-size=1 node_modules/@playwright/test/cli.js test --config=playwright.craft.config.ts tests/e2e/project-pages.spec.ts --output=.local/project-pages-results --reporter=list
```

New unit checks cover collection separation, drafts, repeated product versions and malformed engineering details. Browser checks cover screenshots, case-study navigation, unique collection entries, layout overflow, both themes, Axe accessibility and keyboard disclosure controls.

## Release verification

TypeScript, full ESLint, all 49 unit tests and the Vercel production build passed. All four browser checks passed against the deployment candidate. The two collections contained 10 client/business and 11 personal projects at verification time; architecture notes were available for AgencyOS and NexusERP. Desktop/mobile screenshots were visually reviewed. No new performance score is claimed.

Promoted release: `portfolio-v2-glr74tjhh-mahesh123-pros-projects.vercel.app` (`dpl_HDawSfr8GkcibJMVCGciPegHu1nz`).
