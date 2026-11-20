import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { objectId } from "@/lib/registry";
import { checkOrigin, errorResponse, readJson } from "@/lib/http";
import { z } from "zod";
import { inboxUpdate } from "@/lib/inbox-validation";
import { mailConfigured } from "@/lib/message-notifications";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const u = new URL(request.url);
    const page = Math.max(
      1,
      Math.min(10000, Number(u.searchParams.get("page")) || 1),
    );
    const status = u.searchParams.get("status");
    const q = (u.searchParams.get("q") || "").slice(0, 100);
    const kind = u.searchParams.get("kind"),
      due = u.searchParams.get("due") === "1";
    const [unread, followUpsDue] = await Promise.all([
      db.contactSubmission.count({ where: { status: "new" } }),
      db.contactSubmission.count({
        where: { status: { not: "archived" }, followUpAt: { lte: new Date() } },
      }),
    ]);
    if (u.searchParams.get("summary") === "1")
      return Response.json(
        { unread, followUpsDue },
        { headers: { "Cache-Control": "no-store" } },
      );
    const where = {
      ...(["feedback", "project", "meeting"].includes(kind || "")
        ? { kind: kind! }
        : kind === "contact"
          ? {
              OR: [
                { kind: "contact" },
                { kind: null },
                { kind: { isSet: false } },
              ],
            }
          : {}),
      ...(due
        ? { followUpAt: { lte: new Date() }, status: { not: "archived" } }
        : {}),
      ...(["new", "read", "replied", "archived"].includes(status || "")
        ? { status: status! }
        : {}),
      ...(q ? { subject: { contains: q, mode: "insensitive" as const } } : {}),
    };
    const [items, total] = await Promise.all([
      db.contactSubmission.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 20,
        skip: (page - 1) * 20,
      }),
      db.contactSubmission.count({ where }),
    ]);
    return Response.json(
      { items, total, unread, followUpsDue, mailConfigured: mailConfigured() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function PATCH(request: Request) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    const b = inboxUpdate.parse(await readJson(request));
    await db.$transaction([
      db.contactSubmission.update({
        where: { id: b.id },
        data: {
          ...(b.status !== undefined ? { status: b.status } : {}),
          ...(b.notes !== undefined ? { notes: b.notes } : {}),
          ...(b.followUpAt !== undefined
            ? {
                followUpAt: b.followUpAt ? new Date(b.followUpAt) : null,
                reminderSentAt: null,
              }
            : {}),
        },
      }),
      db.auditLog.create({
        data: {
          actorId: user.id,
          action: b.status ? `inbox:${b.status}` : "inbox:update-follow-up",
          target: b.id,
        },
      }),
    ]);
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
    await db.$transaction([
      db.contactSubmission.delete({ where: { id: b.id } }),
      db.auditLog.create({
        data: { actorId: user.id, action: "delete-message", target: b.id },
      }),
    ]);
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
