import { publicContent } from "@/lib/content";
import { portfolioActivity } from "@/lib/portfolio-activity";
import { PublicFrame } from "@/components/public-frame";
import { ArrowUpRight } from "@/components/icons";
import { siteUrl } from "@/lib/http";
import styles from "@/components/portfolio-overview.module.scss";
export const metadata = {
  title: "Portfolio activity",
  description:
    "Published engineering notes and recorded project-preview checks from Bakki Mahesh’s portfolio.",
  alternates: { canonical: `${siteUrl()}/activity` },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [{ entries, resume }, params] = await Promise.all([
    publicContent(),
    searchParams,
  ]);
  const filter = ["projects", "writing"].includes(params.type || "")
    ? params.type
    : "all";
  const activity = portfolioActivity(entries).filter(
    (item) => filter === "all" || item.type === filter,
  );
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <header className={styles.intro}>
          <span className="eyebrow">THE PORTFOLIO / IN PROGRESS</span>
          <h1>
            Notes from
            <br />
            the workbench.
          </h1>
          <p>
            A chronological view of published engineering notes and recorded
            checks of the project previews. Follow an idea back to the work
            behind it.
          </p>
        </header>
        <nav className={styles.filters} aria-label="Activity filters">
          {[
            ["all", "All activity"],
            ["projects", "Project previews"],
            ["writing", "Writing"],
          ].map(([key, label]) => (
            <a
              key={key}
              href={key === "all" ? "/activity" : `/activity?type=${key}`}
              aria-current={filter === key ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <ol className={styles.timeline}>
          {activity.map((item) => (
            <li key={item.key}>
              <time dateTime={item.date}>
                {new Date(item.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                })}
              </time>
              <div>
                <small>{item.label.toUpperCase()}</small>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <a href={item.href}>
                  {item.type === "writing"
                    ? "Read article"
                    : "Explore case study"}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </li>
          ))}
        </ol>
        {!activity.length && (
          <p className={styles.note}>
            No published activity is recorded for this filter yet.
          </p>
        )}
        <p className={styles.note}>
          Project dates identify recorded public-preview checks. They do not
          represent launch dates or independently verified product milestones.
        </p>
      </main>
    </PublicFrame>
  );
}
