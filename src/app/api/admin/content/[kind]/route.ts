import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveEntry } from "@/lib/content";
import { kindSchema } from "@/lib/registry";
import { checkOrigin, errorResponse, readJson } from "@/lib/http";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  try {
    await requireAdmin();
    const kind = kindSchema.parse((await params).kind);
    const u = new URL(request.url);
    const page = Math.max(
      1,
      Math.min(10000, Number(u.searchParams.get("page")) || 1),
    );
    const q = (u.searchParams.get("q") || "").slice(0, 100);
    const status = u.searchParams.get("status");
    const where = {
      kind,
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
      ...(["draft", "published", "archived"].includes(status || "")
        ? { status: status! }
        : {}),
    };
    const [items, total] = await Promise.all([
      db.contentEntry.findMany({
        where,
        take: 20,
        skip: (page - 1) * 20,
        orderBy: [{ order: "asc" }, { id: "asc" }],
      }),
      db.contentEntry.count({ where }),
    ]);
    return Response.json(
      { items, total, page },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  try {
    const user = await requireAdmin();
    checkOrigin(request);
    return Response.json(
      await saveEntry(
        kindSchema.parse((await params).kind),
        await readJson(request),
        user.id,
      ),
      { status: 201 },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
