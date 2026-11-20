import { publicContent } from "@/lib/content";
import { text, list } from "@/lib/entry-data";
import { uniqueProjects, projectImage } from "@/lib/project-presentation";
import { PublicFrame } from "@/components/public-frame";
import { SavedWorkspace } from "@/components/saved-workspace";
import { siteUrl } from "@/lib/http";
import styles from "@/components/project-comparison.module.scss";

export const metadata = {
  title: "Saved projects",
  description:
    "Revisit, compare and export your own shortlist of portfolio projects.",
  alternates: { canonical: `${siteUrl()}/saved` },
  robots: { index: false, follow: true },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const projects = uniqueProjects(
    entries.filter((e) => e.kind === "project"),
  ).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: text(p.data, "description"),
    image: projectImage(p),
    technologies: list(p.data, "technologies"),
  }));
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <header className={styles.intro}>
          <span className="eyebrow">YOUR COLLECTION / SAVED LOCALLY</span>
          <h1>
            Good work.
            <br />
            Worth another look.
          </h1>
          <p>
            Your personal shortlist. Revisit a case study, compare approaches,
            or download a summary to keep for later. Saved projects stay in this
            browser.
          </p>
        </header>
        <SavedWorkspace projects={projects} />
        <noscript>
          Enable JavaScript to read this browser’s saved projects.{" "}
          <a href="/pages/projects">Browse all projects</a>.
        </noscript>
      </main>
    </PublicFrame>
  );
}
