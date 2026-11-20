# Portfolio transitions

The motion update coordinates native page transitions, shared project previews, heading reveals, menu entrance and hover arrows.

- Public same-origin page navigation gets a short upward fade, while the navigation header has its own stable snapshot.
- Published project images use a stable name from the entry ID in both galleries and case studies. Supporting browsers interpolate the preview into the case-study screenshot. Standard links, history, modified clicks and downloads keep their native behavior.
- Section headings and their supporting copy stagger slightly as they enter view. All content remains present before JavaScript, and animations are canceled on cleanup or motion preference changes.
- The More menu uses a short fade/translate entrance. Project links, directory links, buttons and social links use coordinated arrow movement on hover-capable devices.

The existing CMS animation preferences and system reduced-motion preference remain authoritative. Shared image names are removed and native snapshot animations disabled when motion is off. Browsers without cross-document View Transitions keep normal navigation. No animation dependencies, route interception, delayed clicks or artificial page-load waits were added.

## Source

- `src/styles/transitions.scss` — coordinated native snapshots and hover affordances
- `src/components/motion-system.tsx` — staggered section headings
- `src/components/project-gallery.tsx`, `project-detail.tsx` — shared image names
- `src/components/navigation.tsx`, `navigation/navigation.module.scss` — stable header and menu entrance
- `src/app/layout.tsx` — stylesheet import
- `tests/e2e/transitions.spec.ts` — navigation, completed browser transition, back history and reduced motion

The global `src/app/loading.tsx` boundary was moved to `src/app/admin/loading.tsx`. Public pages use native document navigation, so they now render their real content before the browser captures the incoming transition. This avoids animating the generic loading skeleton. Admin workspace loading feedback is retained. The browser keeps the previous public page while waiting for the server response.

Browser implementation references: [MDN: Using the View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using), [Chrome: Cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document).

## Verified release

Build `portfolio-v2-m79m2g6xf-mahesh123-pros-projects.vercel.app`, deployment `dpl_54kuEjUteGbYzXZv1674WvCqzShP`. TypeScript, targeted ESLint, formatting and the production build passed. Four browser checks passed on this build: homepage themes/responsiveness/keyboard access/Axe, project filtering and evidence links, actual native page transition and browser history, and reduced motion. The transition test verifies the case-study image exists when the incoming snapshot is taken. Its midpoint was captured and visually reviewed.

The filter test now waits for the session intro to finish before typing. No new performance score is claimed.
