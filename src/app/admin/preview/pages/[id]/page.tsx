import { redirect, notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { publicContent } from "@/lib/content";
import { objectId, type Entry } from "@/lib/registry";
import { CustomPage } from "@/components/custom-page";
export const dynamic = "force-dynamic";
export const metadata = {title:"Private page preview",robots:{index:false,follow:false}};
export default async function PreviewPage({params}:{params:Promise<{id:string}>}) {
  try { await requireAdmin(); } catch { redirect("/admin/login"); }
  const id = objectId.safeParse((await params).id);
  if (!id.success) notFound();
  const entry = await db.contentEntry.findFirst({where:{id:id.data,kind:"page"}});
  if (!entry) notFound();
  const {entries} = await publicContent();
  return <CustomPage entry={entry as unknown as Entry} entries={entries} preview />;
}
