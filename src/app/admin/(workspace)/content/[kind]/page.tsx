import { notFound } from "next/navigation";
import { kindSchema } from "@/lib/registry";
import { ContentManager } from "@/components/admin/content-manager";
export default async function ContentPage({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const k = kindSchema.safeParse((await params).kind);
  if (!k.success) notFound();
  return <ContentManager key={k.data} kind={k.data} />;
}
