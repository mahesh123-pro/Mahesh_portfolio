import { describe, it, expect } from "vitest";
import { contentDraft } from "../../src/lib/content-draft";
import { entrySchema } from "../../src/lib/registry";

describe("content editor repeated saves", () => {
  const response = {
    id: "entry-id",
    kind: "animations",
    title: "Animation & effects",
    slug: "main",
    status: "published",
    order: 0,
    featured: false,
    revision: 2,
    data: { enabled: "On" },
    categorySlug: "",
    assetIds: [],
    createdAt: "2026-10-21",
    updatedAt: "2026-10-21",
  };
  it("accepts consecutive saves using full server responses without weakening validation", () => {
    const { id, ...request } = contentDraft(response);
    expect(id).toBe(response.id);
    expect(entrySchema.parse(request).revision).toBe(2);
    const { id: nextId, ...nextRequest } = contentDraft({
      ...response,
      revision: 3,
    });
    expect(nextId).toBe(response.id);
    expect(entrySchema.parse(nextRequest).revision).toBe(3);
    expect(
      entrySchema.safeParse({ ...request, kind: "animations" }).success,
    ).toBe(false);
    expect(Object.keys(request).sort()).toEqual(
      [
        "title",
        "slug",
        "status",
        "order",
        "featured",
        "data",
        "revision",
      ].sort(),
    );
  });
  it("keeps restored drafts editable and omits identifiers on new entries", () => {
    expect(
      contentDraft({ ...response, status: "draft", revision: 4 }),
    ).toMatchObject({ status: "draft", revision: 4 });
    const fresh = contentDraft({
      title: "New",
      slug: "new",
      status: "draft",
      order: 0,
      featured: false,
      data: {},
    });
    expect(fresh).not.toHaveProperty("id");
    expect(fresh).not.toHaveProperty("revision");
    expect(entrySchema.safeParse(fresh).success).toBe(true);
  });
});

