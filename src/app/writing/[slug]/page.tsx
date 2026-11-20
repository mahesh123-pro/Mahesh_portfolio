import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { publicContent } from "@/lib/content";
import { siteUrl } from "@/lib/http";
import { slugSchema, type Entry, text } from "@/lib/registry";
import { ArticlePage } from "@/components/article-page";
import { PublicFrame } from "@/components/public-frame";
export const dynamic = "force-dynamic";
const article = cache(async (slug: string) =>
  slugSchema.safeParse(slug).success
    ? db.contentEntry.findFirst({
        where: { kind: "post", slug, status: "published" },
      })
    : null,
);
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = await article((await params).slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const data = (post as unknown as Entry).data;
  const description = text(data, "metaDescription") || text(data, "excerpt");
  return {
    title: post.title,
    description,
    alternates: { canonical: `${siteUrl()}/writing/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `${siteUrl()}/writing/${post.slug}`,
      ...(text(data, "publishedAt")
        ? { publishedTime: text(data, "publishedAt") }
        : {}),
      ...(text(data, "image")
        ? { images: [`${siteUrl()}/api/media/${text(data, "image")}`] }
        : {}),
    },
    twitter: { card: "summary" },
  };
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = await article((await params).slug);
  if (!post) notFound();
  const { entries, resume } = await publicContent();
  const data = (post as unknown as Entry).data;
  const author =
    text(data, "author") ||
    text(entries.find((e) => e.kind === "profile")?.data, "name");
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <PublicFrame entries={entries} resume={resume}>
      <ArticlePage post={post as unknown as Entry} entries={entries} />
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: text(data, "excerpt"),
            datePublished: text(data, "publishedAt"),
            author: { "@type": "Person", name: author },
            mainEntityOfPage: `${siteUrl()}/writing/${post.slug}`,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </PublicFrame>
  );
}
