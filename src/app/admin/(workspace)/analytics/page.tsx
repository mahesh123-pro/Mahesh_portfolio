function reportingStart(days: number) {
  return new Date(Date.now() - (days - 1) * 86400000)
    .toISOString()
    .slice(0, 10);
}
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import styles from "@/components/admin/inbox.module.scss";
export default async function Analytics({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams,
    days = [7, 30, 90].includes(Number(params.days)) ? Number(params.days) : 30;
  const since = reportingStart(days);
  const [events, pages, daily, settings] = await Promise.all([
    db.analyticsDaily.groupBy({
      by: ["event"],
      where: { day: { gte: since } },
      _sum: { count: true },
    }),
    db.analyticsDaily.groupBy({
      by: ["path"],
      where: { day: { gte: since }, event: "pageview" },
      _sum: { count: true },
      orderBy: { _sum: { count: "desc" } },
      take: 20,
    }),
    db.analyticsDaily.groupBy({
      by: ["day"],
      where: { day: { gte: since }, event: "pageview" },
      _sum: { count: true },
      orderBy: { day: "asc" },
    }),
    db.contentEntry.findFirst({
      where: { kind: "settings", status: "published" },
    }),
  ]);
  const eventNames: Record<string, string> = {
    pageview: "Page loads",
    project_open: "Project opens",
    contact_open: "Contact actions",
    resume_download: "Resume download clicks",
    booking_open: "Meeting page opens",
    enquiry_open: "Project enquiry opens",
    feedback_open: "Feedback page opens",
  };
  const maximum = Math.max(1, ...daily.map((d) => d._sum.count || 0));
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">ANONYMOUS / AGGREGATE COUNTS</span>
          <h1>Portfolio activity</h1>
          <p>
            Public page loads and selected actions. No visitor identifiers or
            message content.
          </p>
        </div>
        <a className="button secondary" href="/admin/content/settings">
          Analytics settings
        </a>
      </div>
      <nav className="row-actions" aria-label="Analytics date range">
        {[7, 30, 90].map((d) => (
          <a
            className="button secondary"
            key={d}
            href={`?days=${d}`}
            aria-current={days === d ? "page" : undefined}
          >
            Last {d} days
          </a>
        ))}
      </nav>
      <p className="notice">
        {(settings?.data as { privacyAnalytics?: boolean })?.privacyAnalytics
          ? "Aggregate counting is enabled."
          : "Counting is currently disabled in Website settings."}{" "}
        Counts represent events, not unique people. DNT, GPC and browser opt-out
        choices are respected.
      </p>
      <div className={styles.stats}>
        {Object.entries(eventNames).map(([key, label]) => (
          <div key={key}>
            <strong>
              {events.find((e) => e.event === key)?._sum.count || 0}
            </strong>
            {label}
          </div>
        ))}
      </div>
      <section className="admin-panel">
        <h2>Page loads over time</h2>
        {daily.length ? (
          <>
            <svg
              viewBox="0 0 800 160"
              role="img"
              aria-label={`Daily page loads over the last ${days} days`}
              style={{ width: "100%", maxHeight: 180, marginTop: 24 }}
            >
              {daily.map((d, i) => (
                <rect
                  key={d.day}
                  x={(i * 800) / daily.length + 2}
                  y={150 - ((d._sum.count || 0) / maximum) * 140}
                  width={Math.max(2, 800 / daily.length - 4)}
                  height={((d._sum.count || 0) / maximum) * 140}
                  rx={2}
                  fill="#8b9dff"
                >
                  <title>
                    {d.day}: {d._sum.count || 0} page loads
                  </title>
                </rect>
              ))}
            </svg>
            <details>
              <summary>View daily counts</summary>
              {daily.map((d) => (
                <p key={d.day}>
                  {d.day}: {d._sum.count || 0}
                </p>
              ))}
            </details>
          </>
        ) : (
          <p>No counts yet for this period.</p>
        )}
      </section>
      <section className="admin-panel">
        <h2>Most viewed pages</h2>
        <div className="activity-list">
          {pages.map((p) => (
            <div key={p.path}>
              <a href={p.path} target="_blank" rel="noopener noreferrer">
                {p.path}
              </a>
              <strong>{p._sum.count || 0}</strong>
            </div>
          ))}
          {!pages.length && <p>No public page loads recorded yet.</p>}
        </div>
      </section>
    </div>
  );
}
