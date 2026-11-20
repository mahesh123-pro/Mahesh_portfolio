# Services and engineering library

`/services` provides a starting point for website, application-interface and prototype conversations. Relevant examples are selected from published project titles, categories and documented technologies. The copy does not promise pricing, availability or delivery dates; those require a conversation through the existing project form. No new client relationships or outcomes are asserted.

`/library` collects published articles with reading times, authored project architecture notes, technology/learning pages, RSS and feedback paths. It uses existing content and does not publish fabricated articles. Drafts remain excluded through `publicContent()`.

Both pages reuse the current public design, support both themes and appear in navigation and the sitemap. Introductory copy lives in the page source; examples and articles update from the CMS. No schema changes, services or dependencies are required. Files: `src/app/services/page.tsx`, `src/app/library/page.tsx`, navigation/sitemap updates and extended discovery/browser checks.

TypeScript, scoped ESLint and all 49 unit tests passed. Browser checks use the Services and Library cases in `tests/e2e/project-pages.spec.ts`.

The Vercel production build and both browser checks passed. Axe checks covered both themes; overflow checks covered 320, 390, 768 and 1440px. Desktop/mobile screenshots were visually reviewed. Release: `portfolio-v2-86k4la9ee-mahesh123-pros-projects.vercel.app` (`dpl_fbqWkkucaDZDuPxbbeF8jLGeCdu2`). No new performance score is claimed.
