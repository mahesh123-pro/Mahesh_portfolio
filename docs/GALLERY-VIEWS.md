# Shareable gallery views

Project galleries support curated order, alphabetical order and most recently checked. The latter sorts explicit CMS `checkedAt` dates, not launch dates. A Reset filters action is available for active search, category, bookmark or sorting choices.

Standalone `/projects`, `/client-work` and `/personal-projects` pages support **Share this view**. Links contain public search text (bounded to 120 characters), category, sort and grid/list layout. Opening such a link restores supported values after hydration. Unknown categories and unsupported options are ignored. Clipboard failure exposes a copyable URL. Browser bookmarks and the saved-only filter are not serialized into links. Homepage galleries do not read these parameters, preventing conflicts between multiple collections on the same page.

No database, authentication, dependencies or new APIs are required. Existing case-study links and project saving remain available. Source: `src/components/project-gallery.tsx`; browser coverage in `tests/e2e/project-pages.spec.ts` checks restoration, sharing status, reset, alphabetic order, mobile overflow and accessibility.

TypeScript, scoped ESLint, the production build and the final browser workflow passed. The browser check covers restored search/sort/list state, share feedback, reset, alphabetical order, 320px overflow and Axe in both themes. An inherited light-theme label/select contrast issue was corrected using public theme tokens. The mobile controls were visually reviewed. Release: `portfolio-v2-r95cn1uqe-mahesh123-pros-projects.vercel.app` (`dpl_g89sfZLyf1EDTDoKvGFudqE8qYCF`). No new performance score is claimed.
