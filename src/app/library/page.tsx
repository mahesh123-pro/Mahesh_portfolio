import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import { readingMinutes } from "@/lib/writing";
import { architectureNotes } from "@/lib/project-collections";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Engineering library",
  description:
    "A reading guide to Bakki Mahesh’s published engineering articles, documented project architecture and learning foundations.",
  alternates: { canonical: "/library" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const posts = entries.filter((e) => e.kind === "post");
  const notes = architectureNotes(entries);
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/library"
      title="Read the thinking. Explore the work."
      description="A reading guide through published engineering notes, documented project decisions and the foundations behind the portfolio."
    >
      {posts.length > 0 && (
        <section className={styles.section}>
          <h2>Engineering notes</h2>
          <div className={styles.grid}>
            {posts.map((post) => (
              <article key={post.id} className={styles.card}>
                <span className="eyebrow">
                  {text(post.data, "category") || "ENGINEERING"} /{" "}
                  {readingMinutes(text(post.data, "body"))} MIN READ
                </span>
                <h3>{post.title}</h3>
                <p>{text(post.data, "excerpt")}</p>
                <a className="button secondary" href={`/writing/${post.slug}`}>
                  Read the article ↗
                </a>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className={styles.section}>
        <h2>Systems, explained.</h2>
        <div className={styles.grid}>
          {notes.map(({ project, summary }) => (
            <article className={styles.card} key={project.id}>
              <span className="eyebrow">PROJECT ARCHITECTURE</span>
              <h3>{project.title}</h3>
              {summary && <p>{summary}</p>}
              <a
                className="button secondary"
                href={`/architecture#architecture-${project.slug}`}
              >
                Explore engineering notes ↗
              </a>
            </article>
          ))}
        </div>
        <p>
          <a className="text-button" href="/architecture">
            View all architecture notes ↗
          </a>
        </p>
      </section>
      <section className={styles.section}>
        <h2>Choose your next direction.</h2>
        <div className={styles.grid}>
          <article className={styles.card}>
            <h3>Follow a technology into the work.</h3>
            <p>
              Find the technologies documented in published projects, then
              explore their case studies.
            </p>
            <a className="button secondary" href="/stack">
              Explore the technology stack ↗
            </a>
          </article>
          <article className={styles.card}>
            <h3>Start with the foundations.</h3>
            <p>
              Read the published education details and engineering notes
              collected on the learning page.
            </p>
            <a className="button secondary" href="/learning">
              Explore learning & foundations ↗
            </a>
          </article>
          <article className={styles.card}>
            <h3>Keep up through your reader.</h3>
            <p>
              Follow public article excerpts through RSS. No email subscription
              is needed.
            </p>
            <a className="button secondary" href="/feed.xml">
              Open the RSS feed ↗
            </a>
          </article>
          <article className={styles.card}>
            <h3>Bring a question or correction.</h3>
            <p>
              Have a useful perspective on an article or a question about a
              project? Share it directly.
            </p>
            <a className="button secondary" href="/feedback">
              Share feedback ↗
            </a>
          </article>
        </div>
      </section>
    </ExplorePage>
  );
}
