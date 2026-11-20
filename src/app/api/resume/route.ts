import { db } from "@/lib/db";
import { errorResponse, HttpError } from "@/lib/http";
import { objectResponse } from "@/lib/storage";
import { limit } from "@/lib/rate-limit";
export async function GET(request: Request) {
  try {
    await limit(request, "download", 30, 60);
    const state = await db.siteState.findUnique({ where: { key: "main" } });
    if (!state?.activeResumeId)
      throw new HttpError(404, "No resume has been published.");
    const resume = await db.resume.findUnique({
      where: { id: state.activeResumeId },
    });
    const asset =
      resume &&
      (await db.mediaAsset.findUnique({ where: { id: resume.assetId } }));
    if (!resume || !asset) throw new HttpError(404, "Resume unavailable.");
    const response = await objectResponse(asset, true);
    const settings = await db.contentEntry.findFirst({
      where: { kind: "settings", status: "published" },
    });
    if ((settings?.data as { analytics?: boolean })?.analytics)
      await db.resume.update({
        where: { id: resume.id },
        data: { downloads: { increment: 1 } },
      });
    return response;
  } catch (e) {
    return errorResponse(e);
  }
}
