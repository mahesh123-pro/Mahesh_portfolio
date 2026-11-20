import { type Entry, text, list } from "./entry-data";
export type HealthIssue = {
  entryId: string;
  title: string;
  kind: string;
  level: "Fix" | "Review";
  message: string;
};
export function portfolioHealth(entries: Entry[]) {
  const issues: HealthIssue[] = [];
  const projects = entries.filter(
    (e) => e.status === "published" && e.kind === "project",
  );
  const seen = new Map<string, string>();
  for (const project of projects) {
    const add = (level: HealthIssue["level"], message: string) =>
      issues.push({
        entryId: project.id,
        title: project.title,
        kind: project.kind,
        level,
        message,
      });
    if (!text(project.data, "description").trim())
      add("Fix", "Add a concise project description.");
    if (!text(project.data, "thumbnail") && !text(project.data, "screenshot"))
      add("Fix", "Add a project preview image.");
    const live = text(project.data, "liveUrl");
    if (!live) add("Review", "No live website link is documented.");
    else if (!/^https:\/\//i.test(live))
      add("Fix", "Use an HTTPS live website URL.");
    if (!list(project.data, "technologies").length)
      add("Review", "Document the project's technology stack.");
    if (!text(project.data, "role").trim())
      add("Review", "Clarify your personal contribution in the case study.");
    if (!text(project.data, "scope").trim())
      add("Review", "Describe the current scope and limitations.");
    for (const key of ["family", "githubUrl", "liveUrl"]) {
      const value = text(project.data, key)
        .trim()
        .toLowerCase()
        .replace(/\.git\/?$/, "")
        .replace(/\/$/, "");
      if (!value) continue;
      const identity = `${key}:${value}`;
      const previous = seen.get(identity);
      if (previous)
        add(
          "Fix",
          `Shares ${key} with ${previous}; review for a duplicate project.`,
        );
      else seen.set(identity, project.title);
    }
  }
  for (const post of entries.filter(
    (e) => e.status === "published" && e.kind === "post",
  )) {
    for (const [key, message] of [
      ["excerpt", "Add an article excerpt."],
      ["body", "Add article content."],
      ["publishedAt", "Add a publication date."],
    ]) {
      if (!text(post.data, key).trim())
        issues.push({
          entryId: post.id,
          title: post.title,
          kind: post.kind,
          level: "Fix",
          message,
        });
    }
  }
  return issues;
}
