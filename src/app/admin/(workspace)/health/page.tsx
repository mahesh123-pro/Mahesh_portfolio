import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { assetReferences, kinds } from "@/lib/registry";
import { type Entry } from "@/lib/entry-data";
import { portfolioHealth } from "@/lib/portfolio-health";
import { HttpError } from "@/lib/http";
import { redirect } from "next/navigation";
export default async function Health() {
  await requireAdmin().catch((error) => {
    if (error instanceof HttpError && [401, 403].includes(error.status))
      redirect("/admin/login");
    throw error;
  });
  const [rows, assets, state] = await Promise.all([
    db.contentEntry.findMany({
      where: { status: "published", kind: { in: kinds } },
      orderBy: [{ kind: "asc" }, { order: "asc" }],
      take: 2000,
    }),
    db.mediaAsset.findMany({ select: { id: true } }),
    db.siteState.findUnique({
      where: { key: "main" },
      select: { activeResumeId: true },
    }),
  ]);
  const entries = rows as unknown as Entry[],
    issues = portfolioHealth(entries),
    knownAssets = new Set(assets.map((a) => a.id));
  for (const entry of entries) {
    for (const asset of assetReferences(entry.kind, entry.data))
      if (!knownAssets.has(asset))
        issues.push({
          entryId: entry.id,
          title: entry.title,
          kind: entry.kind,
          level: "Fix",
          message: `A referenced media asset is missing: ${asset}.`,
        });
  }
  const fixes = issues.filter((i) => i.level === "Fix"),
    reviews = issues.filter((i) => i.level === "Review");
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">PUBLISHING / QUALITY</span>
          <h1>Content health</h1>
          <p>
            Review published content for missing details, duplicate project
            references and missing media.
          </p>
        </div>
        <a className="button secondary" href="/admin/content/project">
          Manage projects
        </a>
      </div>
      <div className="dashboard-stats">
        <a href="#health-checks">
          <span>Published entries</span>
          <strong>{entries.length}</strong>
        </a>
        <a href="#health-checks">
          <span>Fix items</span>
          <strong>{fixes.length}</strong>
        </a>
        <a href="#health-checks">
          <span>Review items</span>
          <strong>{reviews.length}</strong>
        </a>
      </div>
      <div className="admin-panel">
        <h2>Résumé availability</h2>
        <p>
          {state?.activeResumeId
            ? "An active résumé version is configured."
            : "No active résumé is configured. Publish a version in Resume versions to enable downloads."}
        </p>
        <a className="text-button" href="/admin/resumes">
          Manage résumé versions →
        </a>
      </div>
      <section className="admin-panel" id="health-checks">
        <h2>Published-content checks</h2>
        <p>
          These checks inspect CMS records and media-library references. Local
          screenshot files, external websites, checkout flows and remote image
          availability are not probed. Refresh this page after saving changes.
        </p>
        {issues.length ? (
          <div className="health-issues">
            {[...fixes, ...reviews].map((issue, index) => (
              <article
                key={`${issue.entryId}-${index}`}
                style={{
                  padding: "20px 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <span className="badge">{issue.level}</span>
                <h3>{issue.title}</h3>
                <p>{issue.message}</p>
                <a
                  className="text-button"
                  href={`/admin/content/${issue.kind}`}
                >
                  Open {issue.kind} collection →
                </a>
              </article>
            ))}
          </div>
        ) : (
          <p>No issues were found by these content checks.</p>
        )}
      </section>
    </div>
  );
}
