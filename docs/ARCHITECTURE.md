# Architecture

## Request flow

Public server components query MongoDB through Prisma. `publicContent()` deduplicates reads within one server request with `React.cache`, bounds every collection to 100 records, and filters by `status = published`. Project detail queries independently enforce publication. Sitemaps include published projects only (maximum 10,000). Public gallery filtering runs over the server-provided published collection. For portfolios beyond these limits, add cursor-based public pagination and a sitemap index before importing more content.

Heavy WebGL code is dynamically imported only on capable desktop devices without reduced-motion preference. Intersection and document visibility observers unmount the scene when inactive. Mobile and reduced-motion visitors see a CSS sculpture. Native scrolling and anchors remain available. Motion uses transforms/opacity and visible fallback content.

Admin layouts check a database-backed Better Auth session and current administrator role. Every API independently authenticates and authorizes, including file operations. The layout is not the authorization boundary. Mutations require an exact same-origin header. Auth.js-style public administrator signup is not exposed; Better Auth email signup is explicitly disabled.

## Data model

Rather than duplicate identical publishing fields across many MongoDB collections, `ContentEntry` is a discriminated collection. `kind` selects a strict Zod schema from `src/lib/registry.ts`. The same registry drives CMS fields. Unknown fields are rejected, preventing mass assignment. `kind + slug` is unique, and publication/order/category/media references are indexed.

| Collection | Responsibility |
|---|---|
| `AdminUser` (Prisma `User`) | Name, unique email, admin role, timestamps |
| `Account` | Better Auth credential hash, provider and user reference |
| `Session` | Unique opaque session token, expiry, user reference |
| `Verification` | Auth-library verification data |
| `ContentEntry` | Profile, Project, Skill, SkillCategory, Experience, Education, Certification, Achievement, SocialLink, Contact, NavigationItem, Homepage, Theme, SEO and SiteSettings payloads |
| `ContentRevision` | Previous entry snapshots with media references |
| `MediaAsset` | Private object key, filename, alt text, MIME, byte size, dimensions |
| `Resume` | Immutable version number, asset reference, label, download count |
| `SiteState` | Single active resume pointer and atomic version counter |
| `ContactSubmission` | Visitor message and inbox status |
| `AuditLog` | Actor ID, mutation type, record identifier and timestamp |
| `RateBucket` | Hashed fixed-window key, atomic count and TTL expiry |

Binary files never go in MongoDB. Current content and revision references prevent deleting media used in historical content. Content edits create revisions and audit records within a MongoDB transaction; revision numbers implement optimistic concurrency. Asset lock increments coordinate media deletion with new content references. Resume version allocation and activation use transactional state updates.

MongoDB must be a replica set (Atlas qualifies). Prisma Migrate does not support MongoDB. Use `prisma db push`, review proposed indexes, back up before changes, and implement explicit data transformations when changing payload schemas. The seed adds a MongoDB TTL setting through `collMod` after schema synchronization.

## Storage boundary

All objects reside in a private bucket. The browser never sees storage credentials or arbitrary presigned URLs. `/api/media/:id` checks for a published content reference or an admin session before streaming bytes. `/api/resume` serves only the single active resume version. Responses are private/no-store, `nosniff`, and documents use attachment disposition and a restrictive CSP. This intentionally avoids the public Next image cache, which could retain a file after unpublishing; images are optimized during authenticated upload instead.

## Security controls and limits

- Better Auth scrypt-based password hashing and opaque expiring database sessions; HTTP-only, same-site cookies, Secure on HTTPS.
- Eight-hour session expiry; logout and password recovery revoke sessions. No public registration, default passwords, public reset tokens or user-controlled role changes.
- Zod validation, size-bounded JSON and streaming uploads, HTTPS-only external URLs, React text escaping, no rich HTML rendering.
- Exact origin checks on custom mutations and Better Auth’s native CSRF/origin checks.
- Atomic database rate limiting with a privacy-preserving hashed key. Without a trusted ingress header, traffic shares one conservative bucket; no user-provided forwarded header is trusted by default.
- CSP nonces, frame denial, `nosniff`, restricted browser permissions and production HSTS. Inline styles remain allowed for animation libraries; production scripts do not allow eval.
- Consistent API errors do not return stack traces. Audit records do not contain passwords, tokens or message bodies.

Rate limits are fixed windows, so a boundary can permit bursts across adjacent windows. Add ingress-level distributed abuse controls for a public production domain. GLB/PDF validation checks format signatures, not malicious embedded content; these types are attachment-only. Enable a malware scanning pipeline if accepting files from anyone beyond the trusted administrator. Database/storage backups and production monitoring are deployment responsibilities.

## Directory guide

`src/app`: server routes, page metadata, layouts and API handlers. `src/components`: public visual components and admin editors. `src/lib`: schema registry, database, authorization, rate limiting, storage and HTTP policy. `prisma`: schema. `scripts`: local services, provisioning and seed. `tests`: unit and end-to-end checks. `docs`: operations and verification.
