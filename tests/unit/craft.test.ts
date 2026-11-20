import { describe, expect, it } from "vitest";
import { visibleHomeSections } from "../../src/lib/public-sections";
import { skillEvidence, technologyKey } from "../../src/lib/skill-evidence";
import { resolveColorScheme } from "../../src/lib/color-scheme";
import type { Entry } from "../../src/lib/registry";
const entry = (
  kind: string,
  slug: string,
  data: Entry["data"] = {},
  status = "published",
) => ({ id: slug, kind, slug, title: slug, status, data }) as Entry;
describe("public content boundaries", () => {
  it("keeps empty writing and credentials private while preserving populated sections", () => {
    expect(
      visibleHomeSections(
        [entry("project", "one")],
        ["projects", "writing", "credentials", "about"],
      ),
    ).toEqual(["projects", "about"]);
  });
  it("does not count drafts as public evidence", () => {
    expect(
      visibleHomeSections([entry("post", "draft", {}, "draft")], ["writing"]),
    ).toEqual([]);
    expect(visibleHomeSections([], ["writing"], true)).toEqual(["writing"]);
  });
  it("adds publishing destinations as verified content becomes available", () => {
    expect(
      visibleHomeSections(
        [entry("post", "note"), entry("certification", "credential")],
        ["writing", "credentials"],
      ),
    ).toEqual(["writing", "credentials"]);
  });
});
describe("technology evidence", () => {
  it("matches documented aliases without substring guesses", () => {
    expect(technologyKey("Next.js")).toBe(technologyKey("NextJS"));
    expect(
      skillEvidence("React", [
        entry("project", "one", { technologies: ["React"] }),
        entry("project", "two", { technologies: ["React Native"] }),
      ]),
    ).toEqual([{ title: "one", href: "/projects/one" }]);
  });
  it("ignores draft projects and deduplicates alternate product versions", () => {
    expect(
      skillEvidence("TypeScript", [
        entry("project", "draft", { technologies: ["TypeScript"] }, "draft"),
        entry("project", "one", {
          technologies: ["TypeScript"],
          family: "same",
        }),
        entry("project", "two", {
          technologies: ["TypeScript"],
          family: "same",
        }),
      ]),
    ).toHaveLength(1);
  });
});
describe("theme resolution", () => {
  it("uses system preference until a visitor explicitly chooses a theme", () => {
    expect(resolveColorScheme(null, true)).toBe("light");
    expect(resolveColorScheme("invalid", false)).toBe("dark");
    expect(resolveColorScheme("dark", true)).toBe("dark");
    expect(resolveColorScheme("light", false)).toBe("light");
  });
});
