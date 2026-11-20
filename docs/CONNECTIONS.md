# Visitor connections, publishing and inbox

Live website: https://www.maheshkumar.tech/

Release: `portfolio-v2-ep6ukpwsu-mahesh123-pros-projects.vercel.app` (`dpl_4BWPi9HSaQQQ9WvgbznN5CcBskUf`), promoted after staged checks. This document supersedes the résumé, writing and email-configuration limitations in the earlier redesign snapshot.

## Public features

| Feature                | Location                                   | Behavior                                                                                            |
| ---------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Contact                | `/pages/contact`, homepage contact section | Name, reply email, subject and message; stored before notification work                             |
| Feedback               | `/feedback`                                | General feedback, suggestion or problem report; name/email optional; private                        |
| Project enquiry        | `/start-project`                           | Project type, budget range in INR, timeline, summary and requirements; not a quote or contract      |
| Meeting request        | `/meet`                                    | Proposed future local time, IANA time zone and discussion topic; requires personal confirmation     |
| Résumé PDF             | `/api/resume`                              | Original owner-supplied PDF with descriptive download filename                                      |
| Availability           | Hero; Profile & about editor               | Editable label/status and supporting note; no unsupported availability claim added                  |
| Case-study engineering | AgencyOS and NexusERP case studies         | Documented architecture layers and expandable technical decisions                                   |
| Writing                | `/pages/writing` and `/writing/[slug]`     | Two source-grounded implementation notes; existing article filters, reading time, TOC and code copy |
| Privacy                | `/privacy`                                 | Information handling and browser analytics opt-out                                                  |

The new destinations appear under More in navigation, in footer navigation and in connection links near the contact experience. No project was duplicated or added during this release; the published inventory remains 21 distinct projects.

## Private controls

- **Admin → Inbox:** unread count, message-type/status/search filters, due follow-ups, private notes, follow-up date, status changes, reply-by-email and deletion.
- **Admin → Analytics:** 7/30/90-day aggregate counts, daily page-load chart, event totals and most-viewed public pages. These are events, not unique people or verified human visits.
- **Admin → Connections & setup:** notification configuration, reminder controls, booking settings and publishing shortcuts.
- **Profile & about:** availability status, label and details.
- **Website settings:** owner email-notification toggle, aggregate analytics toggle, optional booking URL and meeting instructions.
- **Projects:** optional architecture layers (`Layer | Responsibility | Technology`), engineering decisions (`Decision | Reason`) and technical documentation URL. The two populated examples use existing verified implementation documentation; public screenshots do not establish protected workflow health.
- **Blog posts:** create/edit drafts, preview, publish and revision history. The two new articles describe this portfolio’s actual implementation, not invented employment or project outcomes.
- **Resume versions:** supplied PDF is registered and active through the existing version controls; it can be deactivated or replaced.

Private notes, status and follow-up fields are rejected by the public form schema. All administrative writes retain authentication, origin checks and audit entries. Legacy contact records without a kind remain visible as contact messages.

## Gmail activation — one secret remains

The user selected Gmail. Production is configured with:

| Variable            | Configuration                                                |
| ------------------- | ------------------------------------------------------------ |
| `SMTP_HOST`         | `smtp.gmail.com`                                             |
| `SMTP_PORT`         | `465` (TLS)                                                  |
| `SMTP_USER`         | `kolim5263@gmail.com`                                        |
| `NOTIFICATION_FROM` | `Bakki Mahesh <kolim5263@gmail.com>`                         |
| `NOTIFICATION_TO`   | `kolim5263@gmail.com`                                        |
| `SMTP_PASSWORD`     | **Not supplied — required to activate actual email sending** |
| `CRON_SECRET`       | Generated and configured privately in Vercel                 |

1. Enable 2-Step Verification on the Google account if necessary.
2. Create an app password at https://myaccount.google.com/apppasswords. Google account policy may restrict availability of app passwords.
3. Add it privately as **SMTP_PASSWORD** in Vercel → portfolio-v2 → Settings → Environment Variables → Production. Do not use the account’s ordinary login password or paste a secret into chat.
4. Redeploy so the new secret reaches the runtime.
5. Check **Connections & setup**, then retry an unconfigured message notification from Inbox or submit a new message.

Google reference: https://support.google.com/accounts/answer/185833
SMTP implementation reference: https://nodemailer.com/smtp

Messages save to MongoDB before asynchronous owner notification work. Provider failures do not delete a message or falsely turn a saved submission into an error. Notification state distinguishes pending, sending, accepted by provider, failed and not configured. Acceptance does not guarantee inbox delivery. SMTP cannot promise exactly-once delivery after an ambiguous network failure; concurrent notification attempts are claimed, and stale claims become retryable after five minutes. No automatic visitor email or marketing subscription was added.

Owner alerts and reminder emails have been tested with mocked SMTP acceptance/failure. **Live Gmail delivery has not been tested or claimed**, because the app password is absent.

## Meeting requests and follow-ups

There is no external booking URL yet. `/meet` therefore collects a proposed date/time and time zone and stores a private inbox request. It never claims to reserve a slot. Reply to agree on a time. If an actual booking service is added later, set its HTTPS URL in Website settings; the page will link to that service instead of presenting the request form.

Follow-up dates are stored in UTC and shown in the administrator’s device time zone. Clearing a date removes the reminder; saving a new date resets its sent marker. Due follow-ups remain visible even when email is unavailable.

`vercel.json` schedules `/api/cron/follow-ups` daily at **03:30 UTC / 09:00 Asia/Kolkata**. The endpoint validates `Authorization: Bearer <CRON_SECRET>` using a timing-safe comparison. It performs expired-count cleanup and sends a bounded digest of due non-archived messages only when Gmail and owner notifications are enabled. The manual authenticated reminder action has a rate limit. First scheduled execution and real email delivery are not claimed by a successful authenticated manual endpoint check.

## Résumé handling

The user provided `D:/brave downloads/Cloud_Engineer.pdf`. Both pages were extracted and visually reviewed. Its bytes are preserved in `src/content/resume/cloud-engineer-v1.pdf` and traced into the resume/media server functions; it is not placed under a public static directory. The stable `/api/resume` route serves the currently active version with attachment headers. Its returned bytes were verified against the supplied PDF using SHA-256.

The PDF uses a different email address from the portfolio contact address and contains its own experience/certification wording. It is published unchanged as supplied; these claims were not independently verified or automatically copied into employment/certification CMS records. The website profile remains editable separately.

The bundled file works without configuring S3. Replacing/uploading arbitrary future files through the media library still requires S3-compatible storage. Removing a bundled version from database records does not physically remove it from an old deployment; remove the source file in a subsequent deployment if physical removal is needed.

## Aggregate analytics

`AnalyticsDaily` stores only `id` (hash of day/path/event), `day`, public `path`, event name, aggregate `count`, and `expiresAt`. No visitor IDs, analytics cookies, IP addresses, user agents, query strings, subjects or message contents are stored in this collection. Valid dynamic routes are checked against published content. DNT, GPC and a local browser opt-out are respected. Rate limiting is a separate security mechanism.

The MongoDB expiry index was converted to a TTL index with `expireAfterSeconds: 0`. Counts expire approximately 90 days after record creation; TTL deletion is asynchronous. The authenticated daily task also removes expired counts. Browser preferences and hosting/provider operational logs are separate from this application analytics model. Public counting endpoints cannot prove that every event came from a human.

No external analytics platform, invasive session replay, geolocation or fingerprinting was added. Administrators can disable counting in Website settings.

## Validation performed

- **41 unit tests passed** across eight files: existing regressions plus typed submissions, anonymity, meeting times/time zones, private-field rejection, project requirements, inbox updates, analytics boundaries/opt-out and SMTP configuration/acceptance/failure claims.
- **6 browser tests passed on the live domain**, including the new pages in dark/light themes at 320/390/768/1440px, existing homepage widths, keyboard/mobile navigation, reduced motion, form structure and accessible error feedback. Axe covered WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA in the tested routes. This is not a complete manual accessibility certification.
- ESLint and TypeScript passed. Vercel `npm run build` generated Prisma Client, compiled Next.js 16.4.3, completed TypeScript and built optimized output successfully.
- Live feedback, project, meeting and contact forms each returned 201; typed fields were confirmed in MongoDB and authenticated inbox. Private notes, follow-up persistence, due filters and administrator UI were verified. Temporary QA rows were deleted afterward.
- Actual aggregate count persistence, opt-out blocking browser requests, DNT ignoring an event, rejection of private analytics fields, administrator route protection, cron authentication, TTL configuration, article TOCs/code controls, architecture layers and availability editor were verified.
- Live PDF returned 200 with `application/pdf`, a descriptive attachment filename and an exact byte match to the owner’s file.
- Production dependency audit: **0 production vulnerabilities**. Existing development-tool advisories remain.
- Post-feature mobile Lighthouse diagnostic: **77 performance / 100 accessibility / 100 best practices / 100 SEO**, LCP **2.6s**, CLS **0**, TBT **580ms**. The earlier redesign’s 90 score is historical, not a guarantee for this expanded release. These are laboratory measurements, not field INP or real-user Core Web Vitals.

Validation commands:

```powershell
npm run lint
npm run typecheck
npm test
$env:CRAFT_TEST_URL = 'https://www.maheshkumar.tech'
npm run test:portfolio
npm run build
npm audit --omit=dev
```

The production build ran on Vercel. The database change was additive: optional inbox fields, follow-up index, a new aggregate-count collection and indexes. No destructive migration or production reseed was used.

## Main source changes

- Public UI: connection-page/options, visitor-form, connections SCSS Module, privacy-choice, visitor-analytics, project-engineering and its module.
- Public routes: `/feedback`, `/start-project`, `/meet`, `/privacy`; sitemap/navigation/contact/footer integration.
- Validation/services: visitor-validation, inbox-validation, analytics-validation, telemetry-preference, spam-check, message-notifications.
- APIs: contact persistence/notification pipeline, analytics counts, expanded admin inbox, retry notification, manual follow-ups and authenticated cron.
- Admin: inbox-manager and module, inbox-badge, follow-up-action, Analytics page, Connections & setup page, sidebar links.
- Publishing: CMS availability/settings/project fields; supplied résumé file and bundled storage handler; Next file tracing; Prisma optional inbox fields and AnalyticsDaily; daily Vercel cron; `.env.example`; tests and README.

Content revisions/audit records preserve prior CMS data. Analytics aggregates and test reports are not claims of audience size or project outcomes. Roll back only to a compatible feature build after activation of a bundled resume; older builds without its storage handler cannot serve that active asset.
