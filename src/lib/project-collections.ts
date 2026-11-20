import { type Entry, text, list } from "./entry-data";
import { uniqueProjects } from "./project-presentation";

export function projectCollection(
  entries: Entry[],
  collection: "client" | "personal",
) {
  return uniqueProjects(
    entries.filter((entry) => {
      if (entry.kind !== "project" || entry.status !== "published")
        return false;
      const type = text(entry.data, "workType") || "Personal";
      return collection === "client"
        ? type === "Client" || type === "Business"
        : type === "Personal";
    }),
  );
}
export function architectureNotes(entries: Entry[]) {
  return uniqueProjects(
    entries.filter((e) => e.kind === "project" && e.status === "published"),
  )
    .map((project) => ({
      project,
      summary: text(project.data, "architecture"),
      layers: list(project.data, "architectureLayers")
        .map((line) => line.split("|").map((part) => part.trim()))
        .filter((parts) => parts.length === 3 && parts.every(Boolean)),
      decisions: list(project.data, "technicalDecisions")
        .map((line) => {
          const [title, ...reason] = line.split("|");
          return { title: title.trim(), reason: reason.join("|").trim() };
        })
        .filter((decision) => decision.title && decision.reason),
    }))
    .filter(
      (note) => note.summary || note.layers.length || note.decisions.length,
    );
}
