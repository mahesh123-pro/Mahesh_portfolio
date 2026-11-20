import { requireAdmin } from "@/lib/auth";
import { checkOrigin, errorResponse, HttpError } from "@/lib/http";
import { sendDueReminders, mailConfigured } from "@/lib/message-notifications";
import { limit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  try {
    await requireAdmin();
    checkOrigin(request);
    await limit(request, "follow-up-digest", 1, 60);
    if (!mailConfigured())
      throw new HttpError(
        503,
        "Email delivery is not configured. Due follow-ups remain visible in the inbox.",
      );
    return Response.json(await sendDueReminders());
  } catch (e) {
    return errorResponse(e);
  }
}
