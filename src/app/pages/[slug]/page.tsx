import { hasPublicPageContent } from "@/lib/public-sections";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { publicContent } from "@/lib/content";
import { type Entry, text, slugSchema } from "@/lib/registry";
import { CustomPage } from "@/components/custom-page";
import { siteUrl } from "@/lib/http";
import { headers } from "next/headers";
export const dynamic = "force-dynamic";
const publishedPage = cache(async (slug: string) => {
  if (!process.env.DATABASE_URL || !slugSchema.safeParse(slug).success)
    return null;
  return db.contentEntry.findFirst({
    where: { kind: "page", slug, status: "published" },
  });
});
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const entry = await publishedPage((await params).slug);
  if (!entry) return { title: "Page not found", robots: { index: false } };
  const data = (entry as unknown as Entry).data;
  const description =
    text(data, "metaDescription") || text(data, "description");
  const image = text(data, "image");
  const { entries } = await publicContent();
  return {
    robots: hasPublicPageContent(entries, text(data, "layout"))
      ? undefined
      : { index: false, follow: true },
    title: entry.title,
    description,
    alternates: { canonical: `${siteUrl()}/pages/${entry.slug}` },
    openGraph: {
      title: entry.title,
      description,
      url: `${siteUrl()}/pages/${entry.slug}`,
      type: "website",
      ...(image ? { images: [`${siteUrl()}/api/media/${image}`] } : {}),
    },
    twitter: { card: "summary" },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const entry = await publishedPage((await params).slug);
  if (!entry) notFound();
  const { entries, resume } = await publicContent();
  return (
    <CustomPage
      entry={entry as unknown as Entry}
      entries={entries}
      resume={resume}
      nonce={(await headers()).get("x-nonce") || undefined}
      siteKey={process.env.TURNSTILE_SITE_KEY}
    />
  );
}
