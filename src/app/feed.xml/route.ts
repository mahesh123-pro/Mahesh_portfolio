import { db } from "@/lib/db";
import { type Entry, text } from "@/lib/entry-data";
import { articleFeed } from "@/lib/rss";
import { siteUrl } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET() {
  const [posts, profile] = process.env.DATABASE_URL
    ? await Promise.all([
        db.contentEntry.findMany({
          where: { kind: "post", status: "published" },
          orderBy: { updatedAt: "desc" },
          take: 200,
        }),
        db.contentEntry.findFirst({
          where: { kind: "profile", status: "published" },
          select: { data: true },
        }),
      ])
    : [[], null];
  return new Response(
    articleFeed(
      posts as unknown as Entry[],
      siteUrl(),
      text(profile?.data as Entry["data"] | undefined, "name") ||
        "Bakki Mahesh",
    ),
    {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control":
          "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
