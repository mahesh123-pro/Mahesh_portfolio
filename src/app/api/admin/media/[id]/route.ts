import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkOrigin, errorResponse, readJson, HttpError } from "@/lib/http";
import { objectId } from "@/lib/registry";
import { deleteObject } from "@/lib/storage";
import { z } from "zod";
type Context = { params: Promise<{ id: string }> };
export async function GET(_: Request, { params }: Context) {
  try {
    await requireAdmin();
    const id = objectId.parse((await params).id);
    const [entries, revisions, resumes] = await Promise.all([
      db.contentEntry.findMany({
        where: { assetIds: { has: id } },
        select: { id: true, title: true, kind: true },
        take: 100,
      }),
      db.contentRevision.count({ where: { assetIds: { has: id } } }),
      db.resume.count({ where: { assetId: id } }),
    ]);
    return Response.json({ entries, revisions, resumes });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireAdmin();
    checkOrigin(request);
    return Response.json(
      await db.mediaAsset.update({
        where: { id: objectId.parse((await params).id) },
        data: z
          .strictObject({ alt: z.string().trim().min(1).max(500) })
          .parse(await readJson(request)),
      }),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function DELETE(request: Request, { params }: Context) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const id = objectId.parse((await params).id);
    const asset = await db.$transaction(async (tx) => {
      const a = await tx.mediaAsset.update({
        where: { id },
        data: { lock: { increment: 1 } },
      });
      if (
        (await tx.contentEntry.count({ where: { assetIds: { has: id } } })) ||
        (await tx.contentRevision.count({
          where: { assetIds: { has: id } },
        })) ||
        (await tx.resume.count({ where: { assetId: id } }))
      )
        throw new HttpError(
          409,
          "This asset is referenced by content, revisions or a resume. Remove those references first.",
        );
      await tx.mediaAsset.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "delete-media", target: id },
      });
      return a;
    });
    await deleteObject(asset.key);
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
