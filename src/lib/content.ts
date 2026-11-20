import { cache } from "react";
import { db } from "./db";
import {
  kinds,
  type Entry,
  type Kind,
  type EntryData,
  assetReferences,
  dataSchema,
  entrySchema,
  modules,
} from "./registry";
import { HttpError } from "./http";
import { Prisma } from "@prisma/client";
export const publicContent = cache(async () => {
  if (!process.env.DATABASE_URL)
    return { entries: [] as Entry[], ready: false, resume: false };
  const [published, state] = await Promise.all([
    db.contentEntry.findMany({
      where: { kind: { in: kinds }, status: "published" },
      orderBy: [{ order: "asc" }, { id: "asc" }],
      take: 2000,
    }),
    db.siteState.findUnique({ where: { key: "main" } }),
  ]);
  return {
    entries: published as unknown as Entry[],
    ready: true,
    resume: !!state?.activeResumeId,
  };
});
export const publishedProject = cache(async (slug: string) => {
  return db.contentEntry.findFirst({
    where: { kind: "project", slug, status: "published" },
  }) as unknown as Promise<Entry | null>;
});
export async function saveEntry(
  kind: Kind,
  input: unknown,
  actorId: string,
  id?: string,
) {
  const base = entrySchema.parse(input);
  const data = dataSchema(kind).parse(base.data) as EntryData;
  if (
    kind === "post" &&
    base.status === "published" &&
    (!data.publishedAt ||
      !String(data.body || "").trim() ||
      !String(data.excerpt || "").trim())
  )
    throw new HttpError(
      400,
      "Add an introduction, article content, and publication date before publishing.",
    );
  if (
    kind === "project" &&
    base.status === "published" &&
    (!data.liveUrl ||
      !new URL(String(data.liveUrl)).hostname.endsWith(".vercel.app"))
  )
    throw new HttpError(
      400,
      "Add a public Vercel URL before publishing this project.",
    );
  const assetIds = [...new Set(assetReferences(kind, data))];
  if ("singleton" in modules[kind]) base.slug = "main";
  if (
    kind === "skill" &&
    data.category &&
    !(await db.contentEntry.findUnique({
      where: {
        kind_slug: { kind: "skillCategory", slug: String(data.category) },
      },
    }))
  )
    throw new HttpError(400, "Create the skill category first.");
  return db.$transaction(async (tx) => {
    if (kind === "project" && base.status === "published") {
      const normalize = (value: unknown) =>
        String(value || "")
          .trim()
          .toLowerCase()
          .replace(/\.git\/?$/, "")
          .replace(/\/$/, "");
      const peers = await tx.contentEntry.findMany({
        where: {
          kind: "project",
          status: "published",
          ...(id ? { id: { not: id } } : {}),
        },
        select: { data: true },
        take: 1000,
      });
      if (
        peers.some((peer) => {
          const other = peer.data as Record<string, unknown>;
          return ["family", "githubUrl", "liveUrl"].some(
            (key) =>
              data[key] && normalize(data[key]) === normalize(other[key]),
          );
        })
      )
        throw new HttpError(
          409,
          "This product, repository, or live URL already has a published case study. Update that entry instead.",
        );
    }
    for (const assetId of assetIds) {
      const asset = await tx.mediaAsset.update({
        where: { id: assetId },
        data: { lock: { increment: 1 } },
      });
      const imageFields = [
        "portrait",
        "heroPortrait",
        "thumbnail",
        "gallery",
        "logo",
        "image",
      ];
      const isImage = imageFields.some(
        (key) =>
          data[key] === assetId ||
          (Array.isArray(data[key]) &&
            (data[key] as string[]).includes(assetId)),
      );
      if (isImage && !asset.mime.startsWith("image/"))
        throw new HttpError(
          400,
          "Choose an image for image fields and galleries.",
        );
    }
    const payload = {
      kind,
      title: base.title,
      slug: base.slug,
      status: base.status,
      order: base.order,
      featured: base.featured,
      categorySlug: kind === "skill" ? String(data.category || "") : "",
      data: data as Prisma.InputJsonValue,
      assetIds,
    };
    let entry;
    if (id) {
      const old = await tx.contentEntry.findUnique({ where: { id } });
      if (!old || old.kind !== kind)
        throw new HttpError(404, "Record not found.");
      if (
        kind === "skillCategory" &&
        old.slug !== base.slug &&
        (await tx.contentEntry.count({
          where: { kind: "skill", categorySlug: old.slug },
        }))
      )
        throw new HttpError(
          409,
          "Recategorize the linked skills before changing this category slug.",
        );
      if (old.revision !== base.revision)
        throw new HttpError(
          409,
          "This record changed in another editor. Reload before saving.",
        );
      await tx.contentRevision.create({
        data: {
          entryId: id,
          snapshot: JSON.parse(JSON.stringify(old)),
          assetIds: old.assetIds,
        },
      });
      entry = await tx.contentEntry.update({
        where: { id, revision: base.revision },
        data: { ...payload, revision: { increment: 1 } },
      });
    } else entry = await tx.contentEntry.create({ data: payload });
    await tx.auditLog.create({
      data: {
        actorId,
        action: `${id ? "update" : "create"}:${base.status}`,
        target: `${kind}:${entry.id}`,
      },
    });
    return entry;
  });
}
