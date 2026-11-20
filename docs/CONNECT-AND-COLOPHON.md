# Connect and colophon pages

`/connect` helps visitors choose between the existing project enquiry, contact, feedback and meeting-request flows. It includes the published contact email, social links, RSS and conditional résumé download. No new message endpoint or booking service is introduced. The copy makes clear that meeting requests require confirmation.

`/colophon` explains the actual Next.js/React/TypeScript, Sass, Prisma/MongoDB and Vercel foundations, font choices, CMS publishing, motion preferences, browser storage and accessibility approach. It links to architecture, activity, privacy and feedback. It makes no performance-score or accessibility-certification claims.

Both routes reuse the public theme/layout components, have unique canonical metadata and sitemap entries, and appear in More and the exploration navigation. New explanatory copy lives in the page source; contact/social/resume data continues to come from the CMS. No credentials, migrations, dependencies or paid services are required.

Source: `src/app/connect/page.tsx`, `src/app/colophon/page.tsx`; navigation, sitemap and shared exploration styles. Inline links in exploration-card paragraphs are underlined for distinguishability. Validation uses TypeScript, scoped ESLint, existing unit tests and the Connect/Colophon cases in `tests/e2e/project-pages.spec.ts`.

Release verification: TypeScript, scoped lint, 49 unit tests, the production build and both new-page browser checks passed. Both themes were checked with Axe and widths 320, 390, 768 and 1440px. Desktop/mobile screenshots were visually reviewed. Promoted deployment: `portfolio-v2-2xlciaaxm-mahesh123-pros-projects.vercel.app` (`dpl_7kuxRbhPjmtnQmtXMYjikUYkCHCH`).
