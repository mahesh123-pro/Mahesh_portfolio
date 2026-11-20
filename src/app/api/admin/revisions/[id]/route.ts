import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { objectId, kindSchema } from "@/lib/registry";
import { saveEntry } from "@/lib/content";
import { checkOrigin, errorResponse, readJson, HttpError } from "@/lib/http";
import { z } from "zod";
type Context = { params: Promise<{ id: string }> };
export async function GET(_: Request, { params }: Context) {
  try {
    await requireAdmin();
    return Response.json(
      await db.contentRevision.findMany({
        where: { entryId: objectId.parse((await params).id) },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: Request, { params }: Context) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const id = objectId.parse((await params).id);
    const body = z
      .strictObject({ revisionId: objectId })
      .parse(await readJson(request));
    const r = await db.contentRevision.findFirst({
      where: { id: body.revisionId, entryId: id },
    });
    const current = await db.contentEntry.findUnique({ where: { id } });
    if (!r || !current) throw new HttpError(404, "Revision not found.");
    const s = r.snapshot as Record<string, unknown>;
    return Response.json(
      await saveEntry(
        kindSchema.parse(current.kind),
        {
          title: s.title,
          slug: s.slug,
          status: "draft",
          order: s.order,
          featured: s.featured,
          data: s.data,
          revision: current.revision,
        },
        user.id,
        id,
      ),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
