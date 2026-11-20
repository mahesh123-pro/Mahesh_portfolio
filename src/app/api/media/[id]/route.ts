import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { objectId } from "@/lib/registry";
import { errorResponse, HttpError } from "@/lib/http";
import { objectResponse } from "@/lib/storage";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const id = objectId.parse((await params).id);
    const publicRef = await db.contentEntry.findFirst({
      where: { status: "published", assetIds: { has: id } },
      select: { id: true },
    });
    if (!publicRef) {
      try {
        await requireAdmin();
      } catch {
        throw new HttpError(404, "File not found.");
      }
    }
    const asset = await db.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new HttpError(404, "File not found.");
    return await objectResponse(asset);
  } catch (e) {
    return errorResponse(e);
  }
}
