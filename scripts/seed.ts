import "./env";
import { PrismaClient, Prisma } from "@prisma/client";
import { dataSchema, type Kind } from "../src/lib/registry";
const db = new PrismaClient();
async function add(
  kind: Kind,
  slug: string,
  title: string,
  data: Record<string, unknown>,
  order = 0,
  featured = false,
) {
  await db.contentEntry.upsert({
    where: { kind_slug: { kind, slug } },
    update: {},
    create: {
      kind,
      slug,
      title,
      data: dataSchema(kind).parse(data) as Prisma.InputJsonValue,
      order,
      featured,
      status: "published",
      assetIds: [],
      categorySlug: kind === "skill" ? String(data.category || "") : "",
    },
  });
}
async function main() {
  await add("profile", "main", "Sample portfolio profile", {
    name: "Your name",
    role: "Creative developer",
    tagline: "Building the Future, One Project at a Time.",
    introduction:
      "I turn complex ideas into thoughtful digital experiences. A little design intuition. A lot of engineering curiosity.",
    bio: "This is sample content, ready to become your story. Use the content studio to introduce yourself, describe the work you enjoy, and share what drives your craft.\n\nEverything on this page is managed in the CMS. Replace these examples with your own profile before launching.",
    availability: "Sample portfolio · Make it yours",
    interests: [
      "Thoughtful interfaces",
      "Creative technology",
      "Human-centered design",
    ],
    values: [
      "Make complex things feel simple.",
      "Build with care, refine with purpose.",
    ],
    stats: [],
    milestones: [],
  });
  await add("homepage", "main", "Homepage", {
    eyebrow: "SAMPLE PORTFOLIO / CREATIVE DEVELOPMENT",
    primaryCta: "Explore my work",
    secondaryCta: "Download resume",
    sections: [
      "projects",
      "about",
      "skills",
      "experience",
      "education",
      "certification",
      "achievement",
      "resume",
      "contact",
    ],
  });
  await add("theme", "main", "Visual identity", {
    accent: "cyan",
    enable3d: true,
    motion: true,
  });
  await add("contact", "main", "Contact", {
    heading: "Have something in mind? Let’s build it.",
    description:
      "A new idea, an interesting challenge, or just a hello. I’d love to hear what you’re thinking.",
    email: "",
    location: "",
  });
  await add("settings", "main", "Website settings", {
    footer: "An independent corner of the internet, built with intention.",
    copyright: "Your name",
    analytics: false,
  });
  await add("seo", "main", "Your name — Creative developer", {
    description:
      "Sample portfolio: selected projects, creative development, and thoughtful digital experiences. Replace with your own description before launching.",
  });
  for (const [i, title, href] of [
    [0, "Work", "#projects"],
    [1, "About", "#about"],
    [2, "Toolkit", "#skills"],
    [3, "Contact", "#contact"],
  ] as const)
    await add("navigation", title.toLowerCase(), title, { href }, i * 10);
  await add(
    "project",
    "orbital-interface-study",
    "Orbital — Interface study",
    {
      description:
        "Sample concept: a calm command center for a complex world. A study in information hierarchy and interaction.",
      detail:
        "This is an illustrative project, not a claim of completed client work. Replace it with a real case study or archive it in the CMS.",
      problem:
        "How might a dense dashboard feel clear, calm, and easy to navigate?",
      solution:
        "An exploratory interface with deliberate spacing, progressive disclosure, and a consistent visual language.",
      features: [
        "Clear information hierarchy",
        "Responsive layouts",
        "Accessible interactions",
      ],
      technologies: ["React", "TypeScript", "Design systems"],
      category: "Interface design",
      projectStatus: "In progress",
    },
    0,
    true,
  );
  await add(
    "project",
    "form-and-motion",
    "Form & motion — A digital experiment",
    {
      description:
        "Sample concept: exploring the space where procedural geometry meets interaction design.",
      detail:
        "An illustrative creative coding concept. Use this entry to learn the editor, then replace it with your own work.",
      problem: "Bring depth to an interface while keeping the content usable.",
      solution: "A lightweight geometric scene with a motion-reduced fallback.",
      features: [
        "Pointer-responsive geometry",
        "Reduced-motion support",
        "Adaptive rendering",
      ],
      technologies: ["Three.js", "WebGL", "Motion"],
      category: "Creative development",
      projectStatus: "In progress",
    },
    10,
    true,
  );
  for (const [i, slug, title, description] of [
    [
      0,
      "interface",
      "Interface engineering",
      "The building blocks of useful experiences.",
    ],
    [
      1,
      "systems",
      "Systems & data",
      "Connecting the pieces behind the interface.",
    ],
    [
      2,
      "creative",
      "Creative technology",
      "A space to explore new ways of interacting.",
    ],
  ] as const)
    await add("skillCategory", slug, title, { description }, i * 10);
  // Sample skill names carry no invented proficiency levels; replace these before launch.
  for (const [i, title, category] of [
    [0, "React", "interface"],
    [1, "TypeScript", "interface"],
    [2, "Next.js", "systems"],
    [3, "MongoDB", "systems"],
    [4, "Three.js", "creative"],
    [5, "Motion", "creative"],
  ] as const)
    await add(
      "skill",
      title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title,
      { category, description: "Sample toolkit entry" },
      i * 10,
    );
  await db.siteState.upsert({
    where: { key: "main" },
    create: { key: "main" },
    update: {},
  });
  await db.$runCommandRaw({
    collMod: "RateBucket",
    index: { name: "RateBucket_expiresAt_idx", expireAfterSeconds: 0 },
  });
  console.log(
    "Sample content seeded. Existing entries preserved. Replace sample profile and projects before launch.",
  );
}
main()
  .catch(() => {
    console.error(
      "Seed failed. Check the MongoDB replica set, DATABASE_URL and schema synchronization.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
