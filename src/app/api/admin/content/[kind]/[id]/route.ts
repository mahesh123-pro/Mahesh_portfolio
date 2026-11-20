import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveEntry } from "@/lib/content";
import { kindSchema, objectId } from "@/lib/registry";
import { checkOrigin, errorResponse, readJson, HttpError } from "@/lib/http";
type Context = { params: Promise<{ kind: string; id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const p = await params;
    return Response.json(
      await saveEntry(
        kindSchema.parse(p.kind),
        await readJson(request),
        user.id,
        objectId.parse(p.id),
      ),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function DELETE(request: Request, { params }: Context) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const p = await params;
    const kind = kindSchema.parse(p.kind);
    const id = objectId.parse(p.id);
    const entry = await db.contentEntry.findUnique({ where: { id } });
    if (!entry || entry.kind !== kind) throw new HttpError(404, "Not found.");
    if (
      kind === "skillCategory" &&
      (await db.contentEntry.count({
        where: { kind: "skill", categorySlug: entry.slug },
      }))
    )
      throw new HttpError(
        409,
        "Remove or recategorize this category’s skills first.",
      );
    await db.$transaction(async (tx) => {
      await tx.contentRevision.deleteMany({ where: { entryId: id } });
      await tx.contentEntry.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "delete", target: `${kind}:${id}` },
      });
    });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
