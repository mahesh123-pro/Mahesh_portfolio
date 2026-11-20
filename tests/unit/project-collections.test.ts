import { describe, it, expect } from "vitest";
import { type Entry } from "../../src/lib/entry-data";
import {
  projectCollection,
  architectureNotes,
} from "../../src/lib/project-collections";
const project = (
  slug: string,
  data: Entry["data"],
  status = "published",
): Entry => ({
  id: slug,
  kind: "project",
  slug,
  title: slug,
  status,
  order: 0,
  featured: false,
  revision: 1,
  data,
});
describe("project collections", () => {
  it("separates public collections, omits drafts and groups duplicate product versions", () => {
    const entries = [
      project("client", { workType: "Client", family: "one" }),
      project("client-v2", { workType: "Client", family: "one" }),
      project("business", { workType: "Business" }),
      project("personal", { workType: "Personal" }),
      project("legacy", {}),
      project("draft", { workType: "Client" }, "draft"),
    ];
    expect(projectCollection(entries, "client").map((p) => p.slug)).toEqual([
      "client",
      "business",
    ]);
    expect(projectCollection(entries, "personal").map((p) => p.slug)).toEqual([
      "personal",
      "legacy",
    ]);
  });
  it("publishes only authored architecture and well-formed details", () => {
    const entries = [
      project("stack-only", { technologies: ["AWS"] }),
      project("documented", {
        architecture: "Authored summary",
        architectureLayers: [
          "API | Validates requests | Node.js",
          "invalid | partial",
        ],
        technicalDecisions: [
          "Server validation | Treat client inputs as untrusted",
          "incomplete",
        ],
      }),
      project("private", { architecture: "Private text" }, "draft"),
    ];
    const notes = architectureNotes(entries);
    expect(notes).toHaveLength(1);
    expect(notes[0].project.slug).toBe("documented");
    expect(notes[0].layers).toEqual([["API", "Validates requests", "Node.js"]]);
    expect(notes[0].decisions).toEqual([
      {
        title: "Server validation",
        reason: "Treat client inputs as untrusted",
      },
    ]);
  });
});
