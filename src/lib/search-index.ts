import { type Entry, text, list } from "./entry-data";
export type SearchItem = {
  title: string;
  href: string;
  category: string;
  keywords: string;
};
export function searchIndex(entries: Entry[]): SearchItem[] {
  return entries
    .filter(
      (e) =>
        e.status === "published" &&
        ["project", "post", "page"].includes(e.kind),
    )
    .map((e) => ({
      title: e.title,
      href:
        e.kind === "project"
          ? `/projects/${e.slug}`
          : e.kind === "post"
            ? `/writing/${e.slug}`
            : `/pages/${e.slug}`,
      category:
        e.kind === "project"
          ? "Project"
          : e.kind === "post"
            ? "Writing"
            : "Page",
      keywords: [
        text(e.data, "description"),
        text(e.data, "excerpt"),
        ...list(e.data, "technologies"),
        ...list(e.data, "tags"),
      ]
        .join(" ")
        .slice(0, 600),
    }))
    .concat([
      {
        title: "Project archive",
        href: "/projects",
        category: "Page",
        keywords: "work case studies projects gallery search compare save",
      },
      {
        title: "Writing archive",
        href: "/writing",
        category: "Page",
        keywords: "articles engineering notes blog topics RSS",
      },
      {
        title: "Working process",
        href: "/process",
        category: "Page",
        keywords:
          "approach workflow collaboration scope project planning handoff",
      },
      {
        title: "Technology stack",
        href: "/stack",
        category: "Page",
        keywords: "tools technologies frameworks project examples",
      },
      {
        title: "Learning & foundations",
        href: "/learning",
        category: "Page",
        keywords: "education credentials certifications engineering notes",
      },
      {
        title: "Frequently asked questions",
        href: "/faq",
        category: "Page",
        keywords: "FAQ resume contact availability feedback opportunities",
      },
    ]);
}
