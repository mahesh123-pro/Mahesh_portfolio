import { publicContent } from "@/lib/content";
import { text, list } from "@/lib/entry-data";
import { uniqueProjects, projectImage } from "@/lib/project-presentation";
import { parseProjectSelection } from "@/lib/project-comparison";
import { PublicFrame } from "@/components/public-frame";
import { ProjectComparison } from "@/components/project-comparison";
import { siteUrl } from "@/lib/http";
import styles from "@/components/project-comparison.module.scss";
export const metadata = {
  title: "Compare projects",
  description:
    "Compare selected projects, documented technologies, contributions and current scope. Build and share a shortlist of Bakki Mahesh’s work.",
  alternates: { canonical: `${siteUrl()}/compare` },
  robots: { index: false, follow: true },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ entries, resume }, params] = await Promise.all([
    publicContent(),
    searchParams,
  ]);
  const projects = uniqueProjects(
    entries.filter((e) => e.kind === "project"),
  ).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: text(p.data, "description"),
    image: projectImage(p),
    category: text(p.data, "category"),
    collection: text(p.data, "workType") || "Personal",
    status: text(p.data, "projectStatus"),
    technologies: list(p.data, "technologies"),
    problem: text(p.data, "problem"),
    role: text(p.data, "role"),
    scope: text(p.data, "scope"),
    liveUrl: text(p.data, "liveUrl"),
  }));
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <a className="case-back" href="/pages/projects">
          ← Back to projects
        </a>
        <header className={styles.intro}>
          <span className="eyebrow">PROJECTS / YOUR OWN PERSPECTIVE</span>
          <h1>
            A closer look.
            <br />
            Side by side.
          </h1>
          <p>
            Choose up to three projects to compare their technologies, approach
            and documented scope. Start with your saved projects, or explore
            something new.
          </p>
        </header>
        <ProjectComparison
          projects={projects}
          initial={parseProjectSelection(
            params.projects,
            projects.map((p) => p.slug),
          )}
        />
      </main>
    </PublicFrame>
  );
}
