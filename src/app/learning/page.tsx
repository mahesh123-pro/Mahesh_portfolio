import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Learning & foundations",
  description:
    "Published education, credentials and engineering notes from the portfolio.",
  alternates: { canonical: "/learning" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const education = entries.filter((e) => e.kind === "education");
  const credentials = entries.filter((e) => e.kind === "certification");
  const notes = entries.filter((e) => e.kind === "post").slice(0, 6);
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/learning"
      title="Always a little further."
      description="The foundations behind the work: formal education, published credentials, and ideas explored through engineering notes."
    >
      <section className={styles.section}>
        <h2>Education & foundations</h2>
        {education.length ? (
          <div className={styles.grid}>
            {education.map((e) => (
              <article key={e.id} className={styles.card}>
                <span className="eyebrow">
                  {text(e.data, "institution") || "EDUCATION"}
                </span>
                <h3>{e.title}</h3>
                {text(e.data, "course") && <p>{text(e.data, "course")}</p>}
                <p>{text(e.data, "description")}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            Education details have not been published yet.
          </p>
        )}
      </section>
      <section className={styles.section}>
        <h2>Published credentials</h2>
        {credentials.length ? (
          <div className={styles.grid}>
            {credentials.map((e) => (
              <article key={e.id} className={styles.card}>
                <span className="eyebrow">
                  {text(e.data, "provider") || "CREDENTIAL"}
                </span>
                <h3>{e.title}</h3>
                {text(e.data, "issueDate") && (
                  <p>Issued: {text(e.data, "issueDate").slice(0, 10)}</p>
                )}
                {text(e.data, "credentialUrl") && (
                  <a
                    className="text-button"
                    href={text(e.data, "credentialUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View credential{" "}
                    <span className="sr-only">(opens in a new tab)</span> ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            Credentials will appear here when published.
          </p>
        )}
      </section>
      <section className={styles.section}>
        <h2>Ideas put into words</h2>
        {notes.length ? (
          <div className={styles.grid}>
            {notes.map((e) => (
              <article key={e.id} className={styles.card}>
                <h3>
                  <a href={`/writing/${e.slug}`}>{e.title} ↗</a>
                </h3>
                <p>{text(e.data, "excerpt")}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            Engineering notes are on their way.{" "}
            <a href="/stack">Explore the technology stack →</a>
          </p>
        )}
      </section>
    </ExplorePage>
  );
}
