import { type Entry, text } from "./entry-data";
export const xmlText = (value: string) =>
  value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[character]!,
    );
export function articleFeed(entries: Entry[], base: string, name: string) {
  const posts = entries
    .filter(
      (p) =>
        p.kind === "post" &&
        p.status === "published" &&
        text(p.data, "excerpt") &&
        Number.isFinite(Date.parse(text(p.data, "publishedAt"))),
    )
    .sort(
      (a, b) =>
        Date.parse(text(b.data, "publishedAt")) -
        Date.parse(text(a.data, "publishedAt")),
    )
    .slice(0, 50);
  const url = (path: string) => new URL(path, base).href;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlText(name)} — Engineering notes</title><link>${xmlText(url("/pages/writing"))}</link><description>Published web development and engineering notes by ${xmlText(name)}.</description><language>en</language><atom:link href="${xmlText(url("/feed.xml"))}" rel="self" type="application/rss+xml"/>${posts.map((p) => `<item><title>${xmlText(p.title)}</title><link>${xmlText(url(`/writing/${encodeURIComponent(p.slug)}`))}</link><guid isPermaLink="true">${xmlText(url(`/writing/${encodeURIComponent(p.slug)}`))}</guid><description>${xmlText(text(p.data, "excerpt"))}</description><pubDate>${new Date(text(p.data, "publishedAt")).toUTCString()}</pubDate>${text(p.data, "category") ? `<category>${xmlText(text(p.data, "category"))}</category>` : ""}</item>`).join("")}</channel></rss>`;
}
