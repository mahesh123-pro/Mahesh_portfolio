import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { publicContent } from "@/lib/content";
import { Appearance } from "@/components/appearance";
import { objectId, type Entry } from "@/lib/registry";
import { ProjectDetail } from "@/components/project-detail";
import { redirect, notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private project preview",
  robots: { index: false, follow: false },
};
export default async function PreviewProject({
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
  const entry = await db.contentEntry.findFirst({
    where: { id: id.data, kind: "project" },
  });
  if (!entry) notFound();
  const { entries } = await publicContent();
  return (
    <Appearance
      settings={entries.find((e) => e.kind === "settings")?.data}
      theme={entries.find((e) => e.kind === "theme")?.data}
      animations={entries.find((e) => e.kind === "animations")?.data}
    >
      <div className="preview-banner">
        PRIVATE PROJECT PREVIEW · {entry.status} ·{" "}
        <a href="/admin/content/project">Back to editor</a>
      </div>
      <ProjectDetail p={entry as unknown as Entry} preview />
    </Appearance>
  );
}
