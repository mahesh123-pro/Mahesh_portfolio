import { type Entry, text } from "@/lib/entry-data";
import { uniqueProjects } from "@/lib/project-presentation";
import { ProjectGallery } from "./project-gallery";
export function ProjectCollections({ entries }: { entries: Entry[] }) {
  const projects = uniqueProjects(entries.filter((e) => e.kind === "project"));
  return (
    <div className="full-project-showcase">
      {[
        {
          title: "Personal projects",
          type: "personal",
          description: "Independent products, experiments, and explorations.",
        },
        {
          title: "Client & business projects",
          type: "client",
          description:
            "Web experiences shaped around a brand, a service, or a business problem.",
        },
      ].map((group) => {
        const selected = projects.filter((p) =>
          group.type === "client"
            ? ["Client", "Business"].includes(text(p.data, "workType"))
            : !["Client", "Business"].includes(text(p.data, "workType")),
        );
        return (
          <section
            className="project-collection"
            key={group.type}
            id={`${group.type}-work`}
          >
            <div className="project-collection-heading">
              <span className="eyebrow">
                {selected.length} DISTINCT PROJECTS
              </span>
              <h2>{group.title}</h2>
              <p>{group.description}</p>
            </div>
            <ProjectGallery projects={selected} />
          </section>
        );
      })}
    </div>
  );
}
