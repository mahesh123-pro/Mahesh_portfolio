import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { analyticsSchema } from "@/lib/analytics-validation";
import { checkOrigin, errorResponse, readJson } from "@/lib/http";
import { limit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    if (
      request.headers.get("dnt") === "1" ||
      request.headers.get("sec-gpc") === "1"
    )
      return new Response(null, { status: 204 });
    await limit(request, "anonymous-analytics", 120, 60);
    const value = analyticsSchema.parse(await readJson(request));
    const settings = await db.contentEntry.findFirst({
      where: { kind: "settings", status: "published" },
    });
    if (!(settings?.data as { privacyAnalytics?: boolean })?.privacyAnalytics)
      return new Response(null, { status: 204 });
    const parts = value.path.split("/").filter(Boolean);
    if (parts.length === 2) {
      const kind = { projects: "project", pages: "page", writing: "post" }[
        parts[0]
      ];
      if (
        !kind ||
        !(await db.contentEntry.count({
          where: { kind, slug: parts[1], status: "published" },
        }))
      )
        return new Response(null, { status: 204 });
    }
    const day = new Date().toISOString().slice(0, 10),
      id = createHash("sha256")
        .update(`${day}:${value.path}:${value.event}`)
        .digest("hex");
    await db.$runCommandRaw({
      update: "AnalyticsDaily",
      updates: [
        {
          q: { _id: id },
          u: {
            $inc: { count: 1 },
            $setOnInsert: {
              day,
              path: value.path,
              event: value.event,
              expiresAt: {
                $date: new Date(Date.now() + 90 * 86400000).toISOString(),
              },
            },
          },
          upsert: true,
        },
      ],
    });
    return new Response(null, { status: 204 });
  } catch (e) {
    return errorResponse(e);
  }
}
