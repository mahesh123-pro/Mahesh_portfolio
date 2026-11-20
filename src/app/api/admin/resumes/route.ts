import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { objectId } from "@/lib/registry";
import { checkOrigin, errorResponse, readJson, HttpError } from "@/lib/http";
import { z } from "zod";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const page = Math.max(
      1,
      Math.min(
        10000,
        Number(new URL(request.url).searchParams.get("page")) || 1,
      ),
    );
    const [items, total, state] = await Promise.all([
      db.resume.findMany({
        orderBy: { version: "desc" },
        take: 20,
        skip: (page - 1) * 20,
      }),
      db.resume.count(),
      db.siteState.findUnique({ where: { key: "main" } }),
    ]);
    return Response.json(
      { items, total, activeId: state?.activeResumeId },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: Request) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const b = z
      .strictObject({
        assetId: objectId,
        label: z.string().trim().min(1).max(100),
      })
      .parse(await readJson(request));
    const result = await db.$transaction(async (tx) => {
      const a = await tx.mediaAsset.update({
        where: { id: b.assetId },
        data: { lock: { increment: 1 } },
      });
      if (a.mime !== "application/pdf")
        throw new HttpError(400, "Select a PDF file.");
      const s = await tx.siteState.upsert({
        where: { key: "main" },
        create: { key: "main", resumeSequence: 1 },
        update: { resumeSequence: { increment: 1 } },
      });
      const r = await tx.resume.create({
        data: { ...b, version: s.resumeSequence },
      });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "create-resume", target: r.id },
      });
      return r;
    });
    return Response.json(result, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function PATCH(request: Request) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const b = z
      .strictObject({ activeId: objectId.nullable() })
      .parse(await readJson(request));
    await db.$transaction(async (tx) => {
      if (
        b.activeId &&
        !(await tx.resume.findUnique({ where: { id: b.activeId } }))
      )
        throw new HttpError(404, "Resume not found.");
      await tx.siteState.upsert({
        where: { key: "main" },
        create: { key: "main", activeResumeId: b.activeId },
        update: { activeResumeId: b.activeId },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "activate-resume",
          target: b.activeId || "none",
        },
      });
    });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function DELETE(request: Request) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const b = z.strictObject({ id: objectId }).parse(await readJson(request));
    await db.$transaction(async (tx) => {
      const state = await tx.siteState.upsert({
        where: { key: "main" },
        create: { key: "main" },
        update: { resumeSequence: { increment: 0 } },
      });
      if (state.activeResumeId === b.id)
        throw new HttpError(409, "Deactivate this resume first.");
      await tx.resume.delete({ where: { id: b.id } });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "delete-resume", target: b.id },
      });
    });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
