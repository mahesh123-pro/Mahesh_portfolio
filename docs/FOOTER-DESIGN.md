# Footer refresh

The shared public footer uses a dedicated Sass module for an editorial contact panel, prominent email, a high-contrast conversation action, a personal identity block, navigation and social columns, and a quieter legal row. A subtle architectural arrow and ambient surface connect it to the portfolio’s existing visual language.

The first eight navigation entries are visible. Additional entries remain available in a native **More pages** disclosure, which works without JavaScript and supports keyboard activation. The existing admin fields still control footer visibility, headings, identity, description, navigation mode/custom links, social visibility, résumé visibility/text, back-to-top visibility/text, copyright, note, entrance animation and link effects. The email and location use existing Contact/Profile records.

The design introduces no dependencies, schema changes or new client components. It uses existing theme tokens and the existing Reveal wrapper. Hover motion respects the website motion setting and the browser’s reduced-motion preference. External social links retain `noopener noreferrer`. Existing print styles continue to identify the footer through `site-footer`.

Files: `src/components/site-footer.tsx`, `src/components/site-footer.module.scss`, `tests/e2e/footer.spec.ts`, `playwright.craft.config.ts`.

Validation uses TypeScript, scoped ESLint, a Vercel production build and browser checks for both themes, 320–1920px layouts, footer Axe accessibility, keyboard disclosure, résumé/social links and back-to-top navigation. The deployment uses the existing `portfolio-v2` project and production domain.

## Release verification

TypeScript, scoped ESLint and the production build passed. Both final browser checks passed, including Axe checks for normal and hovered contact actions in both themes, layout widths from 320 through 1920px, current custom navigation, résumé/social links and reduced-motion back-to-top behavior. The current published custom navigation has fewer than nine entries, so its links remain visible and the optional disclosure is omitted. Desktop and mobile screenshots were visually reviewed. No new Lighthouse measurement is claimed.

Promoted release: `portfolio-v2-zkql3gu26-mahesh123-pros-projects.vercel.app` (`dpl_6CMoxGXo9ijSw5sm8R8W7J7pVZ8u`).
