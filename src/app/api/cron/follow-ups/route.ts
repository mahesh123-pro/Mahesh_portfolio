import { db } from "@/lib/db";
import { timingSafeEqual } from "node:crypto";
import { sendDueReminders } from "@/lib/message-notifications";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET,
    header = request.headers.get("authorization");
  if (!secret || !header)
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  const a = Buffer.from(header),
    b = Buffer.from(`Bearer ${secret}`);
  if (a.length !== b.length || !timingSafeEqual(a, b))
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await db.analyticsDaily.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    return Response.json(await sendDueReminders());
  } catch {
    return Response.json(
      { error: "Reminder delivery unavailable" },
      { status: 503 },
    );
  }
}
