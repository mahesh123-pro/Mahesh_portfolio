import { requireAdmin } from "@/lib/auth";
import { checkOrigin, errorResponse, HttpError } from "@/lib/http";
import { limit } from "@/lib/rate-limit";
import { objectId } from "@/lib/registry";
import { notifySubmission, mailConfigured } from "@/lib/message-notifications";
import { db } from "@/lib/db";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    await limit(request, "notification-retry", 5, 60);
    if (!mailConfigured())
      throw new HttpError(
        503,
        "Add your Gmail SMTP app password in Vercel before sending notifications.",
      );
    const id = objectId.parse((await params).id);
    await notifySubmission(id);
    const item = await db.contactSubmission.findUnique({
      where: { id },
      select: { notificationStatus: true },
    });
    await db.auditLog.create({
      data: { actorId: user.id, action: "retry-notification", target: id },
    });
    return Response.json({ ok: true, status: item?.notificationStatus });
  } catch (e) {
    return errorResponse(e);
  }
}
