# Public portfolio redesign

The public UI now uses an editorial layout with a personal identity hero, portrait/interactive-art spotlight, searchable project cards, grid/list views, grouped skills, a focused contact area, and a shared footer. Empty experience, education, credential, achievement and resume sections are hidden on public pages until content is published; private preview retains them.

`src/app/portfolio.scss` contains the public design system, Sass mixins, component layouts and responsive rules. Admin styles remain in the existing stylesheets. `effects.css` applies the CMS animation choices after the SCSS rules. Appearance data attributes retain theme, fonts, type scale, content width, corners, spacing and motion preferences.

Client interactions include section tracking through IntersectionObserver, an accessible mobile menu with Escape/outside-click dismissal, project filtering and layout selection, and copy-email feedback with a mailto fallback. Contact submissions, authentication, revisions, media permissions and published/draft handling continue through the existing API and database.

Local validation passed TypeScript, all nine unit tests, desktop/mobile WCAG checks, responsive widths from 320 to 1440 pixels, project filtering/layout switching, clipboard interaction, mobile navigation, project detail rendering and reduced motion. Runtime dependency audit reported zero vulnerabilities. Browser verification helpers and screenshots live in the ignored `.local/` directory.

Production deployment `dpl_CL98sBsUWyRCUGsiVptvHkJFZKaC` was staged, returned HTTP 200 with the redesigned markup, and was promoted to `https://www.maheshkumar.tech`. The same interaction and accessibility checks passed against the live domain. Production administrator sign-in, authenticated inbox access, contact submission/persistence in MongoDB, and sign-out passed. The temporary contact verification message was removed.
