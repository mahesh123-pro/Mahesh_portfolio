import { publicContent } from "@/lib/content";
import { list, type Entry } from "@/lib/entry-data";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Technology stack",
  description:
    "Explore the technologies behind the published portfolio projects, with examples of where each is used.",
  alternates: { canonical: "/stack" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const technologies = new Map<string, { name: string; projects: Entry[] }>();
  for (const project of entries.filter((e) => e.kind === "project")) {
    for (const name of new Set(
      list(project.data, "technologies")
        .map((t) => t.trim())
        .filter(Boolean),
    )) {
      const key = name.toLocaleLowerCase();
      const group = technologies.get(key) || { name, projects: [] };
      if (!group.projects.some((p) => p.slug === project.slug))
        group.projects.push(project);
      technologies.set(key, group);
    }
  }
  const stack = [...technologies.values()].sort(
    (a, b) =>
      b.projects.length - a.projects.length || a.name.localeCompare(b.name),
  );
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/stack"
      title="The tools behind the work."
      description="A practical index of technologies recorded in the published projects. Follow each tool to its case studies for context and implementation details."
    >
      {stack.length ? (
        <div className={styles.grid}>
          {stack.map(({ name, projects }) => (
            <article key={name} className={styles.card}>
              <span className="eyebrow">
                {projects.length} PROJECT{projects.length === 1 ? "" : "S"}
              </span>
              <h2>{name}</h2>
              <ul>
                {projects.map((project) => (
                  <li key={project.slug}>
                    <a href={`/projects/${project.slug}`}>
                      {project.title}
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>
          Technology examples will appear here as project documentation is
          published. <a href="/overview">Explore the profile overview →</a>
        </p>
      )}
    </ExplorePage>
  );
}
