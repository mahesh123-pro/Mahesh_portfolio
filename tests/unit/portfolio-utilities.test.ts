import { describe, it, expect } from "vitest";
import { portfolioActivity } from "../../src/lib/portfolio-activity";
import { portfolioHealth } from "../../src/lib/portfolio-health";
import type { Entry } from "../../src/lib/entry-data";
const entry = (patch: Partial<Entry>) =>
  ({
    id: "test",
    kind: "project",
    title: "Example",
    slug: "example",
    status: "published",
    data: {},
    order: 0,
    featured: false,
    revision: 1,
    ...patch,
  }) as Entry;
describe("factual portfolio activity", () => {
  it("uses recorded checks and publication dates without treating edits as launches", () => {
    const events = portfolioActivity([
      entry({ data: { checkedAt: "2026-10-28" } }),
      entry({
        id: "post",
        kind: "post",
        data: { publishedAt: "2026-10-29", excerpt: "A note" },
      }),
      entry({
        id: "private",
        status: "draft",
        data: { checkedAt: "2026-10-30" },
      }),
      entry({ id: "bad-date", data: { checkedAt: "2026-02-31" } }),
    ]);
    expect(events.map((e) => e.label)).toEqual([
      "Article published",
      "Public preview checked",
    ]);
    expect(events).toHaveLength(2);
    expect(events[0].date).toBe("2026-10-29");
  });
});
describe("read-only content quality checks", () => {
  it("flags missing public information and normalized duplicate references", () => {
    const first = entry({
      data: {
        description: "Example",
        screenshot: "/preview.webp",
        liveUrl: "https://example.com/",
        family: "example",
        technologies: ["Next.js"],
        role: "Frontend",
        scope: "Preview",
      },
    });
    const other = entry({
      id: "second",
      title: "Second",
      data: { liveUrl: "https://example.com", family: "EXAMPLE" },
    });
    const issues = portfolioHealth([
      first,
      other,
      entry({ id: "draft", status: "draft" }),
    ]);
    expect(issues.filter((i) => i.entryId === "test")).toEqual([]);
    expect(issues.some((i) => i.message.includes("duplicate project"))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes("preview image"))).toBe(true);
    expect(issues.some((i) => i.entryId === "draft")).toBe(false);
  });
});
