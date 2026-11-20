import { type Entry, list } from "./entry-data";
import { uniqueProjects } from "./project-presentation";

const aliases: Record<string, string> = {
  nextjs: "next",
  reactjs: "react",
  nodejs: "node",
  expressjs: "express",
  scss: "sass",
  aws: "amazonwebservices",
  html5: "html",
  css3: "css",
};
export function technologyKey(value: string) {
  const key = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  return aliases[key] || key;
}
/** Evidence comes from a project's documented stack, never from a broad category guess. */
export function skillEvidence(title: string, entries: Entry[]) {
  const key = technologyKey(title);
  return uniqueProjects(
    entries.filter((e) => e.kind === "project" && e.status === "published"),
  )
    .filter((p) =>
      list(p.data, "technologies").some((t) => technologyKey(t) === key),
    )
    .map((p) => ({ title: p.title, href: `/projects/${p.slug}` }));
}
