import { publicContent } from "@/lib/content";
import { uniqueProjects } from "@/lib/project-presentation";
import { ProjectGallery } from "@/components/project-gallery";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Project archive",
  description:
    "Browse published portfolio projects by category, search the work, and save or compare case studies.",
  alternates: { canonical: "/projects" },
};

export default async function Page() {
  const { entries, resume } = await publicContent();
  const projects = uniqueProjects(entries.filter((e) => e.kind === "project"));
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/projects"
      title="Built to be explored."
      description="A home for the published work. Search by technology or topic, explore the case studies, and save the projects you want to revisit."
    >
      {projects.length ? (
        <ProjectGallery projects={projects} initialLimit={projects.length} />
      ) : (
        <p className={styles.empty}>
          Projects will appear here as they are published.{" "}
          <a href="/overview">Explore the profile overview →</a>
        </p>
      )}
    </ExplorePage>
  );
}
