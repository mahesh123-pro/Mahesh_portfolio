import { redirect } from "next/navigation";
import { session } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Content studio",
  robots: { index: false, follow: false },
};
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await session();
  if (!s) redirect("/admin/login");
  const u = await db.user.findUnique({ where: { id: s.user.id } });
  if (u?.role !== "admin") redirect("/admin/login");
  return <AdminShell name={u.name}>{children}</AdminShell>;
}
