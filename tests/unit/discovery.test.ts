import { describe, it, expect } from "vitest";
import { dataSchema, type Entry } from "../../src/lib/registry";
import { siteNavigation } from "../../src/lib/site-navigation";
const entry = (
  kind: Entry["kind"],
  slug: string,
  data: Entry["data"],
  status = "published",
): Entry => ({
  id: slug,
  kind,
  title: slug,
  slug,
  status,
  order: 0,
  featured: false,
  revision: 1,
  data,
});
describe("discovery pages", () => {
  it("keeps utility pages when an unpublished-content section is removed", () => {
    const links = siteNavigation([entry("page", "credentials", { layout: "Credentials", showInNavigation: true })]);
    expect(links.some((link) => link.href === "/pages/credentials")).toBe(false);
    expect(links.some((link) => link.href === "/library")).toBe(true);
    expect(links.some((link) => link.href === "/accessibility")).toBe(true);
  });
  it("accepts the expanded homepage while rejecting duplicate sections", () => {
    const sections = [
      "projects",
      "about",
      "skills",
      "side-hustles",
      "experience",
      "education",
      "credentials",
      "now",
      "writing",
      "socials",
      "resume",
      "approach",
      "contact",
    ];
    expect(dataSchema("homepage").safeParse({ sections }).success).toBe(true);
    expect(
      dataSchema("homepage").safeParse({ sections: [...sections, "skills"] })
        .success,
    ).toBe(false);
  });
  it("links to enabled homepage chapters while preserving separate-page navigation", () => {
    const entries = [
      entry("homepage", "home", {
        sections: ["skills", "side-hustles", "socials"],
      }),
      entry("page", "my-skills", { layout: "Skills", showInNavigation: true }),
      entry("page", "side-hustles", {
        layout: "Side hustles",
        showInNavigation: true,
      }),
      entry("page", "socials", {
        layout: "Social links",
        showInNavigation: true,
      }),
      entry("page", "now", { layout: "Now", showInNavigation: true }),
    ];
    expect(siteNavigation(entries, true).map((l) => l.href)).toEqual([
      "#skills",
      "#side-hustles",
      "#socials",
      "/pages/now",
      "/start-project",
      "/compare",
      "/saved",
      "/overview",
      "/activity",
      "/feedback",
      "/meet",
      "/stack",
      "/learning",
      "/faq",
      "/projects",
      "/writing",
      "/process",
      "/client-work",
      "/personal-projects",
      "/architecture",
      "/connect",
      "/colophon",
      "/services",
      "/library",
      "/explore",
      "/accessibility",
    ]);
    expect(siteNavigation(entries).map((l) => l.href)).toEqual([
      "/pages/my-skills",
      "/pages/side-hustles",
      "/pages/socials",
      "/pages/now",
      "/start-project",
      "/compare",
      "/saved",
      "/overview",
      "/activity",
      "/feedback",
      "/meet",
      "/stack",
      "/learning",
      "/faq",
      "/projects",
      "/writing",
      "/process",
      "/client-work",
      "/personal-projects",
      "/architecture",
      "/connect",
      "/colophon",
      "/services",
      "/library",
      "/explore",
      "/accessibility",
    ]);
  });
  it("preserves existing editorial pages without requiring a template", () => {
    expect(
      dataSchema("page").safeParse({ body: "Existing page" }).success,
    ).toBe(true);
  });
  it("validates card links before publishing editable feature cards", () => {
    const schema = dataSchema("page");
    expect(
      schema.safeParse({
        layout: "Side hustles",
        cards: [
          "Web work | Useful business websites | React, Next.js | /projects/store",
        ],
      }).success,
    ).toBe(true);
    for (const url of [
      "javascript:alert(1)",
      "//other.example",
      "https://user:secret@example.com",
    ])
      expect(
        schema.safeParse({ cards: [`Title | Description | Tag | ${url}`] })
          .success,
      ).toBe(false);
  });
  it("replaces the toolkit anchor with the published Skills page without duplication", () => {
    const pages = [
      entry("navigation", "toolkit", { href: "#skills" }),
      entry("navigation", "contact", { href: "#contact" }),
      entry("page", "my-skills", {
        layout: "Skills",
        showInNavigation: true,
        navigationLabel: "Skills",
      }),
      entry(
        "page",
        "private-page",
        { layout: "Social links", showInNavigation: true },
        "draft",
      ),
    ];
    expect(siteNavigation(pages)).toEqual([
      { title: "Skills", href: "/pages/my-skills" },
      { title: "Start a project", href: "/start-project" },
      { title: "Compare projects", href: "/compare" },
      { title: "Saved projects", href: "/saved" },
      { title: "Professional overview", href: "/overview" },
      { title: "Portfolio activity", href: "/activity" },
      { title: "Feedback", href: "/feedback" },
      { title: "Meet", href: "/meet" },
      { title: "Technology stack", href: "/stack" },
      { title: "Learning & foundations", href: "/learning" },
      { title: "FAQ", href: "/faq" },
      { title: "Project archive", href: "/projects" },
      { title: "Writing archive", href: "/writing" },
      { title: "Working process", href: "/process" },
      { title: "Client & business work", href: "/client-work" },
      { title: "Personal projects", href: "/personal-projects" },
      { title: "Architecture notes", href: "/architecture" },
      { title: "Connect", href: "/connect" },
      { title: "Behind the website", href: "/colophon" },
      { title: "Services & collaboration", href: "/services" },
      { title: "Engineering library", href: "/library" },
      { title: "Explore all pages", href: "/explore" },
      { title: "Accessibility", href: "/accessibility" },
      { title: "contact", href: "/#contact" },
    ]);
    expect(siteNavigation(pages, true).at(-1)?.href).toBe("#contact");
  });
});
