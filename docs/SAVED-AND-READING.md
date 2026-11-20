# Saved workspace and reading preferences

## Visitor features

`/saved` is available in More and from project galleries. It uses the existing browser bookmarks, filters them against the current published project inventory and shows case-study imagery, descriptions and technologies. Search matches those fields. Visitors can remove a bookmark, select up to three current projects for comparison, or download all currently saved public projects as a plain-text shortlist with canonical case-study links. Exports do not include private records or unavailable project slugs. The page is excluded from indexing because each browser has its own collection.

Article pages provide an expandable **Reading preferences** control with standard/larger text, standard/relaxed line spacing and reset. The article body remains server rendered; only preference controls require client JavaScript. The controls are hidden when printing. Preferences are stored under `mahesh:reading:v1`; blocked storage still permits changes for the current page. The privacy page describes this local storage.

No database migrations, credentials, dependencies or additional third-party services are required. Saved projects and reading preferences do not sync between devices. Native browser downloads handle the shortlist file; no export is stored on the server.

## Main files

- `src/app/saved/page.tsx`
- `src/components/saved-workspace.tsx` and its Sass module
- `src/components/reading-controls.tsx` and its Sass module
- `src/components/article-page.tsx`, project gallery, navigation and privacy copy
- `tests/e2e/saved-reading.spec.ts`

## Validation commands

```powershell
node --max-old-space-size=640 --v8-pool-size=1 node_modules/typescript/bin/tsc --noEmit
node --max-old-space-size=512 --v8-pool-size=1 node_modules/eslint/bin/eslint.js src tests/unit
node --max-old-space-size=256 --v8-pool-size=1 node_modules/vitest/vitest.mjs run
node --max-old-space-size=256 --v8-pool-size=1 node_modules/@playwright/test/cli.js test --config=playwright.craft.config.ts tests/e2e/saved-reading.spec.ts --output=.local/saved-reading-results --reporter=list
```

Browser checks cover search, bookmark removal and persistence, downloadable contents, comparison selection, empty state, both themes, narrow layouts, Axe accessibility, actual article font-size changes and persisted/reset preferences. Standard deployment remains the existing Vercel project; build a production candidate, check it, then promote it to the canonical domain.

## Release results

TypeScript, full ESLint, all 47 unit tests and the Vercel production build passed. All three browser tests passed against the corrected production candidate. Layout checks covered 320, 390, 768 and 1440px; Axe checked both themes on the saved workspace and the article controls. A link-only color distinction found during testing was corrected with an underline. Saved collection and reading-control mobile screenshots were visually reviewed. No new Lighthouse score is claimed.

Promoted release: `portfolio-v2-i8gah36bt-mahesh123-pros-projects.vercel.app` (`dpl_GG2sTWVmLaeV6M6HfvvnFCWqQyw8`).
