# Comparing, sharing and following the work

## Project comparison and shareable shortlists

`/compare` lets visitors choose up to three published projects, compare their recorded technologies, problem statements, contributions and current scope, then copy a link to that exact selection. The page is available from More navigation and project galleries.

The comparison page can filter to projects saved in the current browser. Sharing includes only selected public slugs in `?projects=...`; it does not upload local bookmarks or create a visitor account. Shared links work in another browser. Unknown, duplicate and unpublished slugs are ignored, and selection is capped at three. Fields without verified content explicitly indicate that documentation is unavailable rather than inventing expertise, contributions or results.

Comparison data comes directly from published project entries. The utility uses a canonical `/compare` URL and noindex metadata to avoid indexing arbitrary query combinations. The table scrolls inside a labeled region on small screens; project selection and removal are keyboard accessible.

## RSS

`/feed.xml` is an RSS 2.0 feed with up to 50 published article excerpts, dates, categories and canonical case-sensitive article URLs. Drafts, malformed publication dates and article bodies are excluded. XML values are escaped and invalid control characters removed. No email subscription service or mailing list is involved.

The writing list exposes the feed link, and root metadata advertises the RSS alternate. Publishing or updating a CMS article updates the feed without a source deployment; a five-minute shared-cache policy is supplied. RSS includes excerpts with links to read the full article.

## Implementation

- Comparison: `src/app/compare/page.tsx`, `src/components/project-comparison.tsx`, `project-comparison.module.scss`, `src/lib/project-comparison.ts`
- Feed: `src/app/feed.xml/route.ts`, `src/lib/rss.ts`
- Discovery: navigation, project gallery, writing list and metadata
- Privacy: explanation on `/privacy`; anonymous aggregate analytics accepts the new `/compare` path while excluding query strings
- Validation: `tests/unit/comparison-feed.test.ts`, navigation expectations in `tests/unit/discovery.test.ts`, `tests/e2e/comparison-feed.spec.ts`

No database schema changes, credentials or dependencies are required. Existing CMS entry editors continue to manage all public content.

## Release validation

Final staged build: `portfolio-v2-52y6fmjgk-mahesh123-pros-projects.vercel.app` (`dpl_GW7oKSzobernUCbd6WvcEPD4mQZm`). TypeScript, full ESLint and production builds passed. Browser checks confirmed share-copy and reload, three-project selection limits, saved-project filtering, invalid-slug handling, valid RSS XML, existing homepage behavior and project filtering. An Axe contrast issue in the new selector was fixed; the final comparison test passed both themes and 320/390/768/1440px layouts. Comparison screenshots were visually reviewed. No new Lighthouse score is claimed.

All 45 unit tests passed, including XML escaping, published-only feed output, selection limits and analytics exclusion of shortlist query parameters. The tested build was promoted to the production project on 30 October 2026.
