# Profile-led homepage

The homepage now introduces Bakki Mahesh by name before the supporting positioning statement. A larger approved portrait, role, location, résumé action and social links make the person behind the work immediately visible.

## Design

- Desktop uses two balanced columns: large name typography and introduction alongside a prominent portrait with an architectural frame and subtle monogram backdrop.
- Mobile brings the portrait above the introduction so it remains prominent at small widths. The layout uses native scrolling, responsive image sizing and existing light/dark theme tokens.
- Chapter navigation becomes a structured three-column index on desktop and two columns on mobile. Section headings, project collection labels, about spacing, résumé band and contact transition share a consistent editorial treatment.
- A restrained portrait entrance respects reduced motion and the CMS motion preference. No animation library or dependency was added.

The existing profile name, role, location, portrait, availability, introduction, headline and primary CTA continue to come from the CMS. No achievements, employment claims, customer statistics or testimonials were added. Published projects, case-study routes, contact forms, inbox and existing navigation are preserved.

## Source

- `src/components/craft/craft-hero.tsx`
- `src/components/craft/craft-hero.module.scss`
- `src/components/craft/profile-home.module.scss`
- `src/components/portfolio.tsx`
- `tests/e2e/craft.spec.ts` updates the homepage expectation to the profile name and checks portrait loading.

## Release

Staged build: `portfolio-v2-2k48qyqhr-mahesh123-pros-projects.vercel.app`, deployment `dpl_3EpvCKy176Gia3hCcEAd54BPiSFS`.

TypeScript, targeted ESLint and the production build passed. Desktop and mobile renders were visually reviewed in both themes. Browser validation checks responsive widths from 320px through 1920px, themes, keyboard navigation, reduced motion, Axe accessibility, metadata, project links, contact controls, search, saving and sharing. No new Lighthouse measurements are claimed.

Final validation: all 8 browser tests passed on the final staged release (1.9 minutes). Formatting checks passed. Two earlier overlapping test runs collided while writing trace artifacts; the final successful run used `.local/profile-home-test-results` and a single worker. No site assertion failures remained.
