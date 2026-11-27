import { hasPublicPageContent } from "@/lib/public-sections";
import { publicContent } from "@/lib/content";
import { text } from "@/lib/registry";
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/http";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = process.env.DATABASE_URL
    ? await db.contentEntry.findMany({
        where: {
          kind: { in: ["project", "page", "post"] },
          status: "published",
        },
        select: { kind: true, slug: true, updatedAt: true, data: true },
        take: 10000,
      })
    : [];
  const { entries } = await publicContent();
  return [
    { url: siteUrl(), changeFrequency: "weekly", priority: 1 },
    ...[
      "feedback",
      "start-project",
      "meet",
      "privacy",
      "terms",
      "overview",
      "activity",
      "stack",
      "learning",
      "faq",
      "projects",
      "writing",
      "process",
      "client-work",
      "personal-projects",
      "architecture",
      "connect",
      "colophon",
      "services",
      "library",
      "explore",
      "accessibility",
    ].map((path) => ({
      url: `${siteUrl()}/${path}`,
    })),
    ...projects
      .filter(
        (p) =>
          p.kind !== "page" ||
          hasPublicPageContent(
            entries,
            text(p.data as Record<string, string>, "layout"),
          ),
      )
      .map((p) => ({
        url: `${siteUrl()}/${p.kind === "page" ? "pages" : p.kind === "post" ? "writing" : "projects"}/${p.slug}`,
        lastModified: p.updatedAt,
      })),
  ];
}
