import { type Entry, text } from "./entry-data";
export function projectImage(project: Entry) {
  return text(project.data, "thumbnail")
    ? `/api/media/${text(project.data, "thumbnail")}`
    : text(project.data, "screenshot");
}
export function projectFamily(project: Entry) {
  return (
    text(project.data, "family") ||
    text(project.data, "githubUrl")
      .toLowerCase()
      .replace(/\.git\/?$/, "")
      .replace(/\/$/, "") ||
    text(project.data, "liveUrl").replace(/\/$/, "") ||
    project.slug
  );
}
export function uniqueProjects(projects: Entry[]) {
  const seen = new Set<string>();
  return projects.filter((p) => {
    const family = projectFamily(p);
    if (seen.has(family)) return false;
    seen.add(family);
    return true;
  });
}
