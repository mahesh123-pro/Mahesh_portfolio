# Explore directory and accessibility guide

`/explore` groups the current public navigation into work, reading/learning, and connection/background links. It excludes itself, avoids duplicate directory entries and explains the existing search shortcut. CMS navigation titles and published page routes continue to feed the directory automatically.

`/accessibility` documents existing keyboard navigation, theme persistence, article reading controls, system reduced-motion support, intro skipping, search and feedback paths. It explicitly avoids asserting complete accessibility conformance. Guide copy is maintained in the page source; no new personal information or certifications are introduced.

Both pages use the existing responsive public components, unique metadata and sitemap/navigation entries. No dependencies, credentials or database changes are required. Source: `src/app/explore/page.tsx`, `src/app/accessibility/page.tsx`, navigation and sitemap; discovery expectations and browser-page coverage are updated.

Visual review exposed a pre-existing navigation bug: duplicate removal compared positions against the original list after empty-content pages had already been filtered out. This could drop subsequent utility links. Duplicate removal now uses the filtered list; a regression test covers the case. Directory grouping is also calculated without mutating render-local tracking state. Browser verification explicitly checks that key utility links occur once in the directory.

Release: `portfolio-v2-20lyh762c-mahesh123-pros-projects.vercel.app` (`dpl_GjM4DDZMHee5XVYTYwJv56p1N6jf`). The production build, 50 unit tests and both final browser checks passed. Both themes and widths 320, 390, 768 and 1440px were checked; Axe found no tested WCAG violations on these pages. Desktop/mobile visuals and the corrected directory were reviewed. This is scoped verification, not a complete accessibility certification.
