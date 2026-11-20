# Homepage and profile refresh

The homepage hero now uses an asymmetric editorial composition, a framed portrait surface and two compact discovery links: the published project count and the About page. Name, role, availability, location, CTA copy and image overrides continue to use existing CMS content. The approved portrait remains prominent on mobile, with a smaller decorative frame and responsive crop.

The About page replaces the generic technical motif with a profile introduction containing the published name, role, location and a direct overview link. Its existing personal story, approved photograph, interests, principles and education remain connected to the current content. A scoped Sass module refines story typography, portrait framing, spacing and section boundaries.

The Professional Overview page uses a larger portrait and a full-width profile panel. On narrow screens the portrait moves above the profile details. Résumé, contact and print actions remain available. Existing print rules still hide navigation and controls and use a white surface.

Changed files: `craft-hero.tsx`/Sass, `professional-page.tsx`, new `profile-experience.module.scss`, overview image sizes and `portfolio-overview.module.scss`. No dependencies, database schema or personal claims were added.

TypeScript, scoped ESLint and the Vercel production build passed. Browser verification covers homepage navigation/theme behavior, homepage/About/Overview portrait loading, both themes, 320–1440px overflow, Axe accessibility and the existing overview print checks.

All five selected browser tests passed. Desktop and mobile compositions were visually reviewed. The existing homepage regression also checks widths through 1920px, keyboard navigation and reduced motion. Release: `portfolio-v2-vxf1ykni7-mahesh123-pros-projects.vercel.app` (`dpl_4WmK1vweo5Gck7vrghXVKqR5T2vD`). No new Lighthouse score is claimed.
