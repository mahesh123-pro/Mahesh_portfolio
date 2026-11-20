import { publicContent } from "@/lib/content";
import { architectureNotes } from "@/lib/project-collections";
import { ExplorePage, exploreStyles } from "@/components/explore-page";
import styles from "@/components/architecture-notes.module.scss";
export const metadata = {
  title: "Architecture notes",
  description:
    "Explore published system architecture and engineering decisions behind Bakki Mahesh’s projects, connected to their full case studies.",
  alternates: { canonical: "/architecture" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const notes = architectureNotes(entries);
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/architecture"
      title="Beyond the interface."
      description="A closer look at how the software fits together. Published architecture layers, responsibilities and engineering decisions, connected to the projects they belong to."
    >
      {notes.length > 0 && (
        <nav className={styles.index} aria-label="Architecture projects">
          {notes.map(({ project }) => (
            <a href={`#architecture-${project.slug}`} key={project.id}>
              {project.title} ↓
            </a>
          ))}
        </nav>
      )}
      {notes.map(({ project, summary, layers, decisions }, index) => (
        <article
          id={`architecture-${project.slug}`}
          className={styles.note}
          key={project.id}
        >
          <header>
            <span className="eyebrow">
              ENGINEERING NOTE / {String(index + 1).padStart(2, "0")}
            </span>
            <h2>{project.title}</h2>
            {summary && <p className={styles.summary}>{summary}</p>}
            <a className="button secondary" href={`/projects/${project.slug}`}>
              Read full case study ↗
            </a>
          </header>
          {layers.length > 0 && (
            <ol
              className={styles.layers}
              aria-label={`${project.title} architecture layers`}
            >
              {layers.map(([name, responsibility, technology], i) => (
                <li key={`${name}-${i}`}>
                  <span className="eyebrow">
                    LAYER {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3>{name}</h3>
                  <p>{responsibility}</p>
                  <small>{technology}</small>
                </li>
              ))}
            </ol>
          )}
          {decisions.length > 0 && (
            <section className={styles.decisions}>
              <h3>Engineering decisions</h3>
              {decisions.map((decision, i) => (
                <details key={i}>
                  <summary>{decision.title}</summary>
                  <p>{decision.reason}</p>
                </details>
              ))}
            </section>
          )}
        </article>
      ))}
      {!notes.length && (
        <p className={exploreStyles.empty}>
          Architecture notes appear when technical details are published in a
          project’s case study. <a href="/projects">Explore the projects →</a>
        </p>
      )}
    </ExplorePage>
  );
}
