# Deployment and operations

## Production prerequisites

1. Provision a MongoDB replica set (for example Atlas) and a database user limited to this application database. Restrict network access to the host’s allowed egress path.
2. Provision a private S3-compatible bucket with public access blocked. Grant a dedicated principal only object get/put/delete access for the `assets/` prefix. Enable encryption, bucket versioning and retention appropriate to your needs.
3. Configure a Node.js 24 Next.js host (Vercel or a managed Node server). Install with `npm ci`, build with `npm run build`, and use `npm start` for a Node server. Do not run local MongoDB or the local S3 emulator on a production host.
4. Set the environment variables below through the host’s secret store. Use separate databases, buckets, origins and secrets for preview and production environments.
5. Against the intended database, run `npm run db:push`. If you want sample content, run `npm run db:seed` and replace/archive the examples before launch. Without sample content, run `npx tsx scripts/init-database.ts` to initialize site state and the rate-bucket TTL.
6. Run the server-side admin bootstrap using an operator-supplied password, clear the temporary environment variables, and test login/logout.
7. Add the domain in your hosting provider, apply its displayed DNS records at your registrar, and wait for HTTPS certificate issuance. Set `SITE_URL` and `BETTER_AUTH_URL` to the same canonical HTTPS origin, redeploy and redirect alternative domains to it.
8. Publish real profile/projects and upload a real resume. Test public content, draft protection, contact persistence and storage downloads on the deployed domain.

The Vercel project `portfolio-v2` is linked under `mahesh123-pros-projects`. Production database and authentication secrets and canonical origins are configured. On 2026-10-10, Atlas connectivity was restored, schema indexes were initialized in the dedicated `orbitalPortfolio` database, and sample content was seeded. Deployment `dpl_DCHZqJb8ikhFxtj6Di5n5dVQ38sy` was built successfully, checked through Vercel protection, then promoted to the live domains. Canonical origin: `https://www.maheshkumar.tech`. Production verification passed for the homepage, administrator sign-in, authenticated inbox, contact persistence in MongoDB, and sign-out. The temporary verification message was removed. Administrator credentials are stored only in the ignored local `.local/production-admin.txt` file. Private object storage still requires configuration; sample portfolio content still requires replacement. Future deployments should use the normal build command; `.local/vercel-init.json` was used only for initial database setup.

## Environment reference

| Variable | Required | Meaning |
|---|---|---|
| `DATABASE_URL` | Yes | MongoDB connection string with database name; replica set required |
| `BETTER_AUTH_SECRET` | Yes | Cryptographically random secret, at least 32 characters; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` in a private terminal |
| `BETTER_AUTH_URL` | Yes | Canonical app origin, matching `SITE_URL` |
| `SITE_URL` | Yes | Canonical origin used for links, CSRF and metadata |
| `TRUSTED_IP_HEADER` | Recommended | A single header overwritten by your controlled ingress; leave blank if unsure |
| `S3_BUCKET` | Yes | Private bucket name |
| `S3_REGION` | Yes | Bucket region |
| `S3_ENDPOINT` | Optional | HTTPS endpoint for compatible storage; omit for AWS S3 |
| `S3_ACCESS_KEY_ID` | Yes | Restricted storage principal access key |
| `S3_SECRET_ACCESS_KEY` | Yes | Storage principal secret |
| `S3_FORCE_PATH_STYLE` | Optional | `true` when required by the S3-compatible provider |
| `TURNSTILE_SITE_KEY` | Optional | Public site key rendered in the contact widget |
| `TURNSTILE_SECRET_KEY` | Optional | Server verification secret; configure both Turnstile variables together |
| `ADMIN_EMAIL` / `ADMIN_NAME` / `ADMIN_PASSWORD` | Setup only | Operator inputs for bootstrap/recovery; never client variables |

No credential uses a `NEXT_PUBLIC_` prefix. `.env*` is ignored except `.env.example`. Never commit `.local/` (contains local data and QA credentials). Configure request body limits at ingress as well: custom JSON 64 KiB, uploads 4 MiB. The raw upload route avoids multipart overhead and rejects oversized streams. Hosts may impose their own lower ceilings.

## Backups and recovery

- Enable scheduled MongoDB backups or Atlas point-in-time recovery. Retain according to your recovery objective and export encrypted off-account copies if required.
- Enable storage bucket versioning. Back up objects and MongoDB metadata as a coordinated set; restoring only MongoDB can leave missing asset keys.
- For self-managed MongoDB, use `mongodump --uri <secret-managed-uri> --archive=<encrypted-backup-path> --gzip` using a secure mechanism that does not leak the URI into shell history/process logs. Prefer managed backup automation.
- Test restore into an isolated replica set and separate bucket. Restore the database, restore matching object keys, update isolated environment variables, and verify project images, historical revisions and resume downloads.
- After a security incident, revoke sessions (`Session` collection), rotate auth and storage secrets, reset the administrator password, and inspect audit records.

## Logging and troubleshooting

Application error logs contain a sanitized event/code; audit history contains mutation metadata. Configure the host’s log retention and alerts for spikes in 401/403/429/503 responses. Do not enable credential-bearing request-body logging. Monitor MongoDB/storage availability and test the public homepage externally.

| Symptom | Check |
|---|---|
| Prisma transaction/replica-set errors | MongoDB replica-set configuration, database name, allowlist and credentials |
| Windows Prisma `EPERM` engine rename | Stop dev/production Node process, then regenerate/build |
| Login unavailable | Auth secret, canonical origin, database availability, bootstrap completion |
| Valid login rejected | Credential account ID must equal user ID; use current bootstrap script |
| Repeated 429 across visitors | Configure a trustworthy ingress IP header; default intentionally shares a bucket |
| 403 on writes | Browser origin and `SITE_URL` must match exactly (scheme/host/port) |
| Storage 503 | Bucket/endpoint/region, object permissions and encryption support |
| Media cannot be deleted | Check current entries, revisions and resume references in Media library |
| Missing hero animation | Mobile/reduced-motion/WebGL fallback or theme motion/3D disabled |
| Draft URL returns HTTP 200 | Next.js may stream a noindex not-found response after headers; private content is still excluded |

## Dependency audit

Run `npm audit --omit=dev` before release. The local-only `s3rver` development emulator currently has transitive advisories. It binds only to loopback, is excluded from production runtime imports, and must never be exposed or deployed. Production storage uses the maintained AWS SDK. A targeted `deepmerge-ts` override addresses Prisma 6’s tooling advisory; verify Prisma generate/schema sync after future dependency changes.
