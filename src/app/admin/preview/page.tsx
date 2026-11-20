import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { kinds, type Entry } from "@/lib/registry";
import { Portfolio } from "@/components/portfolio";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private draft preview",
  robots: { index: false, follow: false },
};
export default async function Preview() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const groups = await Promise.all(
    kinds.map((kind) =>
      db.contentEntry.findMany({
        where: { kind, status: { in: ["published", "draft"] } },
        orderBy: { order: "asc" },
        take: 100,
      }),
    ),
  );
  const state = await db.siteState.findUnique({ where: { key: "main" } });
  return (
    <Portfolio
      entries={groups.flat() as unknown as Entry[]}
      resume={!!state?.activeResumeId}
      preview
    />
  );
}
