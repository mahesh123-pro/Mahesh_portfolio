import { redirect, notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { publicContent } from "@/lib/content";
import { objectId, type Entry } from "@/lib/registry";
import { ArticlePage } from "@/components/article-page";
import { PublicFrame } from "@/components/public-frame";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private article preview",
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const id = objectId.safeParse((await params).id);
  if (!id.success) notFound();
  const post = await db.contentEntry.findFirst({
    where: { kind: "post", id: id.data },
  });
  if (!post) notFound();
  const { entries } = await publicContent();
  return (
    <PublicFrame entries={entries}>
      <ArticlePage post={post as unknown as Entry} entries={entries} preview />
    </PublicFrame>
  );
}
