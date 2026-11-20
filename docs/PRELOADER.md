# Profile introduction

The preloader now matches the profile-led homepage: an architectural BM monogram, large name, staggered typography, subtle grid and transform-based curtain exit. It uses existing theme tokens and CSS animations, with no new dependencies.

CMS controls remain under **Animation & effects**: welcome preloader on/off, name, caption and entrance speed. The published setting was enabled and its title set to Bakki Mahesh; the existing role caption was preserved. The previous revision is retained by the CMS and a private local backup exists.

The intro plays once per browser session. Standard minimum presentation is 900ms, with an automatic exit starting after at most 2200ms and a 560ms exit transition. Fast and Slow use 500ms and 1200ms minimums. Font and current hero-image decoding are best-effort readiness inputs. The animated track is indeterminate; it does not claim a measured loading percentage.

Skip intro and Escape dismiss it immediately. Page scrolling and interaction are restored, and keyboard focus moves to the main content after the inert state is removed. Admin pages, reduced-motion preferences and the CMS motion-off setting bypass it. No new network calls or visitor identifiers are introduced.

## Source and validation

- `src/components/site-preloader.tsx`
- `src/app/preloader.scss`
- `tests/e2e/preloader.spec.ts`, included in `playwright.craft.config.ts`

TypeScript, targeted ESLint and the Vercel production build passed. All three preloader browser tests passed on `portfolio-v2-flo0z635s-mahesh123-pros-projects.vercel.app` (`dpl_HZKCtP25mD9my3xvr1BkX67P493Q`). Tests cover skip/session behavior, automatic exit, Escape, focus restoration, responsive viewports including 320px and landscape, reduced motion, admin bypass and Axe accessibility in both themes. Desktop and mobile screenshots were visually reviewed in dark and light mode.

Tests extend only the intro timers when capturing the transient visual state; automatic exit is separately tested with real timing. An initial fake-clock approach interfered with React hydration and was replaced. No new Lighthouse measurements are claimed.

An extra homepage regression run on 30 October stalled without a result and was stopped. It is not counted as passed. The three dedicated preloader tests, including post-skip interaction and focus restoration, passed on the final build.

To see the intro again manually, open the website in a fresh private browser session. To disable it, publish Welcome preloader = Off in the CMS.

Published on 30 October 2026. Vercel's alias API confirmed `www.maheshkumar.tech` points to `dpl_HZKCtP25mD9my3xvr1BkX67P493Q`. The existing CLI OAuth session was refreshed before promotion. A post-promotion public HTTP smoke request stalled and was stopped; rendered browser checks above were completed against this same deployment before promotion.
