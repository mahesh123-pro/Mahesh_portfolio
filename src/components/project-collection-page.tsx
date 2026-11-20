import { publicContent } from "@/lib/content";
import { projectCollection } from "@/lib/project-collections";
import { ProjectGallery } from "./project-gallery";
import { ExplorePage, exploreStyles as styles } from "./explore-page";

export async function ProjectCollectionPage({
  collection,
}: {
  collection: "client" | "personal";
}) {
  const { entries, resume } = await publicContent();
  const projects = projectCollection(entries, collection);
  const client = collection === "client";
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path={client ? "/client-work" : "/personal-projects"}
      title={
        client
          ? "Built around real businesses."
          : "Ideas explored. Products built."
      }
      description={
        client
          ? "Client and business projects, together in one collection. Explore the interfaces, documented scope and implementation behind each one."
          : "Independent projects and personal builds. Explore the problem behind each idea, its current scope and the technologies used to bring it to life."
      }
    >
      <div className={styles.collectionNote}>
        <span className="eyebrow">
          {String(projects.length).padStart(2, "0")} PUBLISHED PROJECTS
        </span>
        <p>
          Project status and scope are documented in each case study. A public
          preview may demonstrate a prototype rather than a complete production
          service.
        </p>
      </div>
      <h2 className="sr-only">Projects in this collection</h2>
      {projects.length ? (
        <ProjectGallery projects={projects} initialLimit={projects.length} />
      ) : (
        <p className={styles.empty}>
          No projects are published in this collection yet.{" "}
          <a href="/projects">Browse the project archive →</a>
        </p>
      )}
    </ExplorePage>
  );
}
