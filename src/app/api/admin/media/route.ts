import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkOrigin, errorResponse, HttpError } from "@/lib/http";
import { putObject, deleteObject } from "@/lib/storage";
import { MAX_UPLOAD, validateUpload } from "@/lib/uploads";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const p = Math.max(
      1,
      Math.min(
        10000,
        Number(new URL(request.url).searchParams.get("page")) || 1,
      ),
    );
    const [items, total] = await Promise.all([
      db.mediaAsset.findMany({
        take: 20,
        skip: (p - 1) * 20,
        orderBy: { createdAt: "desc" },
      }),
      db.mediaAsset.count(),
    ]);
    return Response.json(
      { items, total },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: Request) {
  let key: string | undefined;
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    // Stream a raw body, so multipart buffering cannot bypass the size bound.
    const reader = request.body?.getReader();
    if (!reader) throw new HttpError(400, "File required.");
    let size = 0;
    const chunks: Uint8Array[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_UPLOAD) {
        await reader.cancel();
        throw new HttpError(413, "Maximum upload is 4 MB.");
      }
      chunks.push(value);
    }
    const file = await validateUpload(
      Buffer.concat(chunks),
      request.headers.get("content-type") || "",
    );
    const filename =
      decodeURIComponent(request.headers.get("x-filename") || "asset")
        .replace(/[^\p{L}\p{N} ._-]/gu, "")
        .slice(0, 120) || "asset";
    const alt = decodeURIComponent(request.headers.get("x-alt") || "")
      .trim()
      .slice(0, 500);
    if (file.mime.startsWith("image/") && !alt)
      throw new HttpError(400, "Describe the image for accessibility.");
    key = `assets/${crypto.randomUUID()}.${file.ext}`;
    await putObject(key, file.bytes, file.mime);
    const asset = await db.$transaction(async (tx) => {
      const a = await tx.mediaAsset.create({
        data: {
          key: key!,
          filename: file.mime.startsWith("image/")
            ? filename.replace(/\.[^.]+$/, "") + ".webp"
            : filename,
          alt,
          mime: file.mime,
          size: file.bytes.length,
          width: file.width,
          height: file.height,
        },
      });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "upload", target: a.id },
      });
      return a;
    });
    return Response.json(asset, { status: 201 });
  } catch (e) {
    if (key) await deleteObject(key).catch(() => {});
    return errorResponse(e);
  }
}
