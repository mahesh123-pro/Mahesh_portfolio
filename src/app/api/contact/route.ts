import { after } from "next/server";
import { db } from "@/lib/db";
import { visitorSchema } from "@/lib/visitor-validation";
import { checkOrigin, errorResponse, readJson } from "@/lib/http";
import { limit } from "@/lib/rate-limit";
import { checkSpam } from "@/lib/spam-check";
import { notifySubmission } from "@/lib/message-notifications";
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    await limit(request, "contact", 5, 900);
    const b = visitorSchema.parse(await readJson(request));
    if (b.website) return Response.json({ ok: true });
    await checkSpam(b.token);
    const entry = await db.contactSubmission.create({
      data: {
        kind: b.kind,
        name: b.name,
        email: b.email,
        subject: b.subject,
        message: b.message,
        category: b.category,
        projectType: b.projectType,
        budget: b.budget,
        timeline: b.timeline,
        preferredTime: b.preferredTime,
        timeZone: b.timeZone,
        notificationStatus: "pending",
      },
    });
    after(async () => {
      try {
        await notifySubmission(entry.id);
      } catch {
        console.error(
          JSON.stringify({ event: "notification_processing_failed" }),
        );
      }
    });
    return Response.json({ ok: true, kind: b.kind }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
