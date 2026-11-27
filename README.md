# Bakki Mahesh — Digital Craftsmanship

A Next.js 16.4.3 App Router / React 19 / TypeScript portfolio with a portrait focused hero, Geist typography, Phosphor icons, project previews, SCSS Modules, system-aware dark/light themes, MongoDB persistence, an authenticated CMS, optional S3-compatible media, and a real contact inbox. All profile, project, skill, timeline and configuration records are read from MongoDB. Sample content is seeded into the database, never substituted by frontend arrays.

See [the professional redesign and verification record](docs/PROFESSIONAL-REDESIGN.md) for the latest public design changes and validation.

See [the redesign audit, validation and release record](docs/DIGITAL-CRAFTSMANSHIP.md) for the current design and measured results.

## Run locally

Requires Node.js 24 LTS and npm. On Windows, stop the application before regenerating Prisma Client: a running Node process locks its native engine DLL.

```powershell
npm ci
npm run local:services
```

Keep that terminal running. The local-service script downloads and runs a real MongoDB replica set and a loopback-only S3 emulator. It persists data in ignored `.local/`, and creates an ignored `.env` with a random authentication secret only if `.env` does not exist. It does not overwrite external configuration. S3 emulator credentials are publicly known development credentials and must never be used for production.

In another terminal:

```powershell
npm run db:push
npm run db:seed
npm run dev
```

Open [the portfolio](http://localhost:3000) or [the CMS](http://localhost:3000/admin). The seed is idempotent and never overwrites existing content. Sample profile/project/skill records are clearly labeled. No invented experience, certifications, proficiency percentages, or personal statistics are seeded. Empty sections can be disabled in **Homepage → Visible sections**.

### Provision your administrator

There is no public registration or default administrator password. Provide `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` (12–128 characters) to the server-side bootstrap command through your terminal environment or secret manager. Do not put passwords in shell history or tracked files. Example PowerShell prompt:

```powershell
$env:ADMIN_EMAIL = Read-Host 'Administrator email'
$env:ADMIN_NAME = Read-Host 'Administrator name'
$portfolioPassword = Read-Host 'Administrator password' -AsSecureString
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $portfolioPassword).Password
npm run admin:bootstrap
Remove-Item Env:ADMIN_PASSWORD
```

Bootstrap refuses if an administrator exists. During automated local QA, a temporary administrator may be provisioned in ignored `.local/test-admin.json`; remove it with `npx tsx scripts/cleanup-test-admin.ts` before bootstrapping your own. QA credentials are never production credentials.

For server-side password recovery, supply an existing `ADMIN_EMAIL` and a new `ADMIN_PASSWORD`, run `npm run admin:reset`, then clear the password environment variable. Recovery revokes every session for that user. Self-service password recovery and MFA are not enabled.

## Editing and publishing

- **Content collections:** profile, projects, skill categories, skills, experience, education, certifications, achievements, social links, contact details, navigation, homepage, theme, SEO, and site settings. Forms validate on both client and server. Lists support search, status filters, pagination and order controls.
- **Publication:** `draft`, `published`, and `archived`. Public queries only read published entries. Saving a published record as draft removes it from the public site. Preview saved drafts in the authenticated preview. History restores previous content as draft; revision conflicts prevent silently overwriting concurrent edits.
- **Media:** upload JPEG/PNG/WebP/PDF/GLB files, maximum 4 MiB. Images are decoded, bounded by pixel count, stripped of metadata, resized to at most 2400px and encoded as WebP. SVG/HTML are rejected. PDF and GLB are signature-checked and delivered as attachments. PDFs are not malware-scanned. Upload new media and select it in an editor to replace an asset; historical references retain the old asset.
- **Resume:** upload a PDF to media, create a labeled version, then make it active. Previous versions stay private. The stable public download URL is `/api/resume`. Optional download counting is controlled in Website settings; counts measure requests, not unique people.
- **Inbox:** submissions are stored with `new`, `read`, `replied`, or `archived` status. Replies open your email client. No email is sent by the server.
- **Settings:** select a palette, fonts, spacing and motion preferences; reorder or disable sections and edit navigation, footer and SEO metadata. Native browser animations replace Motion and WebGL. The optional introduction is off by default so it does not delay content. System theme detection runs before paint; manual theme choices persist.

## Commands

| Command                   | Purpose                                             |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | Development server                                  |
| `npm run build`           | Generate Prisma client and production build         |
| `npm start`               | Production server                                   |
| `npm run typecheck`       | Strict TypeScript check                             |
| `npm test`                | Validation/upload security unit tests               |
| `npm run test:e2e`        | Browser, API, MongoDB and storage integration tests |
| `npm run db:push`         | Synchronize MongoDB indexes/schema                  |
| `npm run db:seed`         | Idempotent sample content and rate-bucket TTL index |
| `npm run admin:bootstrap` | One-time server-side administrator setup            |
| `npm run admin:reset`     | Password replacement and session revocation         |

Integration tests require local services and an application server. Provision a random local QA account with `npx tsx scripts/test-admin.ts`, prepare isolated QA records with `npx tsx scripts/prepare-tests.ts`, then run `npm run test:e2e`. Browser tests use installed Microsoft Edge. Adjust Playwright’s `channel` if testing on another platform. Test preparation refuses non-loopback databases. Clean up the test administrator afterward. Never point these tests at production.

## Architecture and deployment

See [architecture](docs/ARCHITECTURE.md), [deployment and environment variables](docs/DEPLOYMENT.md), and [verification results](docs/VERIFICATION.md).

The application is ready for configuration on a Node-compatible Next.js host. A production MongoDB replica set, private object-storage bucket, real owner content, an administrator, domain, and runtime secrets are required before launch. Local verification does not establish production availability, a Lighthouse score, or a complete security audit.

## Public design and content

`src/styles/tokens.scss` defines themes and shared tokens. `src/components/craft/` owns the hero, project gallery, journey and shared public presentation; navigation has its own module. Existing CMS layouts and URLs remain supported. No WebGL or Motion dependency is loaded. Public display helpers are separated from CMS validation, and homepage form libraries load as the contact section approaches the viewport. Project evidence is matched to documented stacks by `src/lib/skill-evidence.ts`; no percentage ratings are used.

The homepage and navigation omit empty writing/credential collections. Their routes are preserved and marked noindex until populated. Write real articles through the CMS (headings, lists, safe links, fenced code, table of contents and copy controls). Case-study fields include overview, problem, objective, contribution, architecture, design process, challenges, results, learning and future improvements. Empty optional sections remain hidden.

`npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` validate the source. With the app running, `CRAFT_TEST_URL` selects the browser-test target for `npm run test:portfolio` (default localhost:3400). The historical `test:e2e` suite requires an isolated local database and seeded QA administrator; never point its mutation/security tests at production.

The owner-supplied cloud engineer résumé PDF is active at `/api/resume`, and two implementation articles are published. Feedback, project enquiries and meeting requests share the authenticated inbox. Gmail SMTP integration and a daily follow-up digest are configured, but delivery requires a privately configured `SMTP_PASSWORD` app password in Vercel. Anonymous aggregate analytics is enabled with DNT/GPC support, browser opt-out and 90-day expiry. Future media uploads still require S3-compatible storage. Contact success means saved to the CMS inbox, not an email delivered.

See [Connections features and Gmail activation](docs/CONNECTIONS.md) for public routes, admin controls, validation results and operational limits.
