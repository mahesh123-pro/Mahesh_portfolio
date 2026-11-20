import { describe, it, expect } from "vitest";
import { parseProjectSelection } from "../../src/lib/project-comparison";
import { articleFeed, xmlText } from "../../src/lib/rss";
import type { Entry } from "../../src/lib/entry-data";
import { analyticsSchema } from "../../src/lib/analytics-validation";
describe("shared public project selection", () => {
  it("counts comparison visits without accepting selection query strings", () => {
    expect(
      analyticsSchema.safeParse({ path: "/compare", event: "pageview" })
        .success,
    ).toBe(true);
    expect(
      analyticsSchema.safeParse({
        path: "/compare?projects=agencyos",
        event: "pageview",
      }).success,
    ).toBe(false);
  });
  it("limits to three unique published inventory slugs", () => {
    expect(
      parseProjectSelection("a,a,private,b,c,d", ["a", "b", "c", "d"]),
    ).toEqual(["a", "b", "c"]);
    expect(parseProjectSelection(["a"], ["a"])).toEqual([]);
    expect(parseProjectSelection("<script>", ["a"])).toEqual([]);
  });
});
describe("published article RSS", () => {
  it("escapes XML content and removes invalid control characters", () => {
    expect(xmlText("<hello a=\"b\"> & 'x'" + String.fromCharCode(1))).toBe(
      "&lt;hello a=&quot;b&quot;&gt; &amp; &apos;x&apos;",
    );
  });
  it("includes valid published article excerpts without draft bodies", () => {
    const post = {
      kind: "post",
      status: "published",
      slug: "safe-note",
      title: "A & B",
      data: {
        excerpt: "Public <excerpt>",
        body: "Private body is not syndicated",
        publishedAt: "2026-10-25",
        category: "Engineering",
      },
    } as unknown as Entry;
    const result = articleFeed(
      [
        post,
        { ...post, status: "draft", slug: "secret" },
        {
          ...post,
          slug: "invalid",
          data: { ...post.data, publishedAt: "not-a-date" },
        },
      ],
      "https://example.com",
      "Mahesh",
    );
    expect(result).toContain("A &amp; B");
    expect(result).toContain("Public &lt;excerpt&gt;");
    expect(result).toContain("https://example.com/writing/safe-note");
    expect(result).not.toContain("secret");
    expect(result).not.toContain("Private body");
    expect(result).not.toContain("/writing/invalid");
  });
});
