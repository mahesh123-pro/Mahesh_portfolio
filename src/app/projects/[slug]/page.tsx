import { headers } from "next/headers";
import { ProjectDetail } from "@/components/project-detail";
import { notFound } from "next/navigation";
import { publishedProject, publicContent } from "@/lib/content";
import { Appearance } from "@/components/appearance";
import { SiteFooter } from "@/components/site-footer";
import { Navigation } from "@/components/navigation";
import { text } from "@/lib/registry";
import { siteUrl } from "@/lib/http";
import type { Metadata } from "next";
import { siteNavigation } from "@/lib/site-navigation";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = process.env.DATABASE_URL ? await publishedProject(slug) : null;
  if (!p) return { title: "Project not found", robots: { index: false } };
  return {
    title: p.title,
    description: text(p.data, "description"),
    alternates: { canonical: `${siteUrl()}/projects/${p.slug}` },
    twitter: { card: "summary_large_image" },
    openGraph: {
      url: `${siteUrl()}/projects/${p.slug}`,
      type: "website",
      title: p.title,
      description: text(p.data, "description"),
      ...(text(p.data, "thumbnail") || text(p.data, "screenshot")
        ? {
            images: [
              text(p.data, "thumbnail")
                ? `${siteUrl()}/api/media/${text(p.data, "thumbnail")}`
                : new URL(text(p.data, "screenshot"), siteUrl()).toString(),
            ],
          }
        : {}),
    },
  };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!process.env.DATABASE_URL) notFound();
  const p = await publishedProject((await params).slug);
  if (!p) notFound();
  const { entries, resume } = await publicContent();
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const settings = entries.find((e) => e.kind === "settings")?.data;
  const links = siteNavigation(entries);
  return (
    <Appearance
      animations={entries.find((e) => e.kind === "animations")?.data}
      settings={entries.find((e) => e.kind === "settings")?.data}
      theme={entries.find((e) => e.kind === "theme")?.data}
    >
      <Navigation
        name={text(profile, "name") || "Portfolio"}
        links={links}
        subtitle={text(settings, "brandSubtitle") || undefined}
        contactLabel={text(settings, "contactButtonLabel") || undefined}
      />
      <script
        nonce={(await headers()).get("x-nonce") || undefined}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: p.title,
            description: text(p.data, "description"),
            url: `${siteUrl()}/projects/${p.slug}`,
            creator: {
              "@type": "Person",
              name: text(profile, "name"),
              url: siteUrl(),
            },
            ...(text(p.data, "screenshot")
              ? {
                  image: new URL(
                    text(p.data, "screenshot"),
                    siteUrl(),
                  ).toString(),
                }
              : {}),
            ...(text(p.data, "liveUrl")
              ? { sameAs: text(p.data, "liveUrl") }
              : {}),
            keywords: Array.isArray(p.data.technologies)
              ? p.data.technologies.join(", ")
              : undefined,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectDetail
        p={p}
        related={entries
          .filter((e) => e.kind === "project" && e.id !== p.id)
          .sort(
            (a, b) =>
              Number(text(b.data, "category") === text(p.data, "category")) -
              Number(text(a.data, "category") === text(p.data, "category")),
          )
          .slice(0, 3)}
      />
      <SiteFooter entries={entries} resume={resume} />
    </Appearance>
  );
}
