# Verification results

Verified locally on 10 October 2026, Windows, Node.js 24.15, Microsoft Edge, Next.js 16.4 production build, a real MongoDB replica set, and loopback S3-compatible object storage.

## Results

| Check | Result |
|---|---|
| Prisma schema synchronization and seed | Passed against MongoDB |
| Strict TypeScript | Passed, including production build checking |
| `npm run build` | Passed; all routes built successfully |
| `npm test` | 9 tests passed |
| `npm run test:e2e` against `npm start` | 9 tests passed in 37.6 seconds |
| `npm audit --omit=dev` | 0 known vulnerabilities |
| Automated WCAG A/AA checks | No detected violations on public page, login and admin inbox |
| Desktop and 390px mobile layout | Verified; mobile page has no horizontal overflow |
| WebGL / reduced-motion fallback | Verified with browser test |

## Verified flows

- Published MongoDB content renders in the public portfolio; project filtering/search and mobile navigation respond.
- Login through the browser reaches the private dashboard. Logout makes subsequent protected API requests unauthorized.
- Unauthenticated reads/mutations/uploads are denied. Public administrator signup fails.
- Creating a draft through the actual CMS form persists data and renders in authenticated project preview.
- A draft’s title/description are absent from its public URL and it is absent from the sitemap. Publishing makes the project publicly available; restoring a revision hides it again as draft.
- Cross-origin authenticated mutation attempts are denied. Stale revision writes return conflict.
- Invalid image uploads are rejected. PDF upload persists bytes in object storage and metadata in MongoDB.
- Private media cannot be fetched anonymously. Active resume downloads stream the stored file with attachment disposition. Deactivation removes public access.
- Deleting a referenced media asset returns conflict; removal succeeds after the resume reference is deleted.
- Contact submission persists and appears in the admin inbox; status changes and deletion work.
- Changing the administrator role to `viewer` immediately denies an existing session access to content and upload endpoints.
- Repeated login and contact requests receive HTTP 429 from the database-backed limiter.
- The 3D scene renders in WebGL-capable desktop browsers and is removed when reduced motion is enabled, leaving a visible fallback. No browser page errors were detected by that test.

## Fixes made during verification

- Corrected bootstrap credential account IDs for the installed Better Auth version.
- Replaced unsupported MongoDB JSON-path filtering with an indexed scalar category reference.
- Fixed the rate-limit TTL index initialization.
- Raised navigation/sidebar label contrast following axe findings.
- Forced dynamic rendering for nonce-bearing CSP pages.
- Added authenticated project-detail preview so draft gallery links remain private and usable.
- Updated vulnerable production dependencies and removed an unused storage package.

## Boundaries of this evidence

This is local verification, not a penetration test or proof that all possible attacks are prevented. No hosted deployment, production credential integration, cross-browser Safari/Firefox test, manual screen-reader audit, load test or Lighthouse measurement has been performed. Turnstile integration is implemented but its external verification requires real provider keys and has not been exercised here. MFA, self-service email recovery, server-sent email notifications, drag-and-drop ordering and PDF inline preview are not enabled; ordering is available through numeric fields and accessible up/down controls.

The S3 development emulator has four transitive development-only advisories (three high, one moderate). It is restricted to loopback and must not be deployed. Production imports use the AWS SDK, and the production dependency audit passed. Review the deployment guide before exposing the application publicly.

Test artifacts are ignored under `.local/` and `playwright-report/`. QA accounts and test rate-limit state are removed after verification. Real portfolio content and production services remain to be configured by the owner.
