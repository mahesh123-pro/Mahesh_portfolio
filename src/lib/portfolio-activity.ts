import { type Entry, text } from "./entry-data";
export type PortfolioActivity = {
  key: string;
  title: string;
  date: string;
  type: "projects" | "writing";
  label: string;
  description: string;
  href: string;
};
export function portfolioActivity(entries: Entry[]): PortfolioActivity[] {
  return entries
    .filter((e) => e.status === "published")
    .flatMap((entry): PortfolioActivity[] => {
      const project = entry.kind === "project",
        post = entry.kind === "post";
      if (!project && !post) return [];
      const date = text(
        entry.data,
        project ? "checkedAt" : "publishedAt",
      ).slice(0, 10);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
      )
        return [];
      return [
        {
          key: entry.id,
          title: entry.title,
          date,
          type: project ? "projects" : "writing",
          label: project ? "Public preview checked" : "Article published",
          description: text(entry.data, project ? "description" : "excerpt"),
          href: `/${project ? "projects" : "writing"}/${entry.slug}`,
        },
      ];
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
    )
    .slice(0, 100);
}
