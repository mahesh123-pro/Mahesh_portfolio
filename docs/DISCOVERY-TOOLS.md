# Search, saved projects and sharing

Added three public discovery tools without new dependencies, database migrations or credentials.

- **Search:** the header search button opens a native modal dialog. Ctrl/Cmd+K opens it outside editable fields. Search matches published project/page/article titles, technology names and summaries locally. Escape closes it, focus returns to the trigger, and keyboard users can Tab through results. Only a compact public index is sent to the browser; draft bodies and private records are excluded. Results are limited to 30 per query.
- **Saved projects:** Save/Unsave buttons on project galleries and case studies store project slugs in `mahesh:saved-projects:v1` in local storage. Saved projects filters each gallery's own collection; existing search/category filters still apply. Changes synchronize across galleries and tabs. There is no account sync, visitor identifier or server-side shortlist. Clearing browser data removes the list. Storage errors are shown honestly.
- **Sharing:** Copy project link writes the current origin and case-study pathname to the clipboard, excluding query parameters and fragments. If clipboard access fails, the page tells the visitor to use the address bar.

The privacy page documents browser storage and local search. CMS preview project galleries intentionally omit save/share actions; the search index excludes drafts.

## Source

`src/lib/search-index.ts`, `src/components/site-search.tsx`, `site-search.module.scss`, `project-tools.tsx`; integrated into navigation, public frame, homepage, project gallery and case-study detail. Navigation and gallery styles accommodate the new controls at small widths.

## Validation

`npm run typecheck`, `npm run lint`, `npm test`, production Vercel build, and `tests/e2e/discovery-tools.spec.ts` cover search, no-match state, Escape/focus, mobile widths, modal accessibility, saved-project persistence and clipboard sharing. The existing portfolio suite remains available with `npm run test:portfolio`.

No new performance scores are claimed for this release. Gmail notification activation remains dependent on the privately configured production `SMTP_PASSWORD` described in [CONNECTIONS.md](./CONNECTIONS.md).

Verified release: `portfolio-v2-jx1gfwva9-mahesh123-pros-projects.vercel.app` (`dpl_EBbeWV9zCtQU1bvYKLg3wdR9axKZ`). TypeScript, ESLint, all 41 unit tests and the production build passed. All 8 browser tests passed against the ready staged release, including the existing forms, themes, responsive layouts, metadata and accessibility checks. Mobile search and saved-project controls were also visually reviewed at 320px. The initial search test caught the browser search field consuming Escape; the dialog now handles that key explicitly. A run started before the final deployment was ready timed out; the complete suite above ran successfully after readiness was confirmed.
