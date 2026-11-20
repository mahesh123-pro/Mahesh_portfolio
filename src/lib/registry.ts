import { z } from "zod";
export type Field = {
  key: string;
  label: string;
  type?:
    | "textarea"
    | "list"
    | "url"
    | "asset"
    | "assets"
    | "number"
    | "checkbox"
    | "date"
    | "select";
  options?: string[];
  required?: boolean;
};
const f = (
  key: string,
  label: string,
  type?: Field["type"],
  options?: string[],
): Field => ({ key, label, type, options });
export const modules = {
  animations: {
    label: "Animation & effects",
    singleton: true,
    fields: [
      f("preloader", "Welcome preloader", "select", ["On", "Off"]),
      f("preloaderTitle", "Preloader name"),
      f("preloaderCaption", "Preloader caption"),
      f("enabled", "Website animations", "select", ["On", "Off"]),
      f("revealEffect", "Scroll reveal effect", "select", [
        "Slide up",
        "Fade",
        "Slide left",
        "Zoom",
        "None",
      ]),
      f("speed", "Animation speed", "select", ["Fast", "Standard", "Slow"]),
      f("easing", "Transition easing", "select", [
        "Ease out",
        "Smooth",
        "Linear",
      ]),
      f("distance", "Movement distance", "select", [
        "Subtle",
        "Standard",
        "Expressive",
      ]),
      f("replay", "Replay scroll reveals", "select", ["Once", "Every visit"]),
      f("hoverEffect", "Card hover effect", "select", [
        "Lift",
        "Glow",
        "Tilt",
        "None",
      ]),
      f("buttonEffect", "Button hover effect", "select", [
        "Lift",
        "Glow",
        "None",
      ]),
      f("transitionSpeed", "Hover transition speed", "select", [
        "Fast",
        "Standard",
        "Slow",
      ]),
      f("scrollBehavior", "Anchor scrolling", "select", ["Smooth", "Instant"]),
      f("scrollProgress", "Scroll progress indicator", "select", [
        "Show",
        "Hide",
      ]),
      f("hero3d", "Interactive hero 3D", "select", [
        "Use theme setting",
        "Off",
      ]),
      f("heroEntrance", "Hero entrance", "select", [
        "None",
        "Fade",
        "Slide up",
        "Zoom",
      ]),
      f("pageEntrance", "Page entrance", "select", [
        "None",
        "Fade",
        "Slide up",
      ]),
      f("entranceSpeed", "Entrance speed", "select", [
        "Fast",
        "Standard",
        "Slow",
      ]),
      f("imageHover", "Image hover effect", "select", [
        "None",
        "Zoom",
        "Brighten",
        "Desaturate",
      ]),
      f("navigationHover", "Navigation hover effect", "select", [
        "Accent",
        "Underline",
        "Glow",
        "None",
      ]),
      f("hoverDistance", "Hover lift distance", "select", [
        "Subtle",
        "Standard",
        "Expressive",
      ]),
    ],
  },
  footer: {
    label: "Footer",
    singleton: true,
    fields: [
      f("visibility", "Footer visibility", "select", ["Show", "Hide"]),
      f("heading", "Main heading"),
      f("headingAccent", "Second heading line"),
      f("identity", "Name / role line"),
      f("description", "Footer description", "textarea"),
      f("copyright", "Copyright name"),
      f("note", "Bottom note"),
      f("navigationMode", "Footer links", "select", [
        "Website navigation",
        "Custom links",
        "Hidden",
      ]),
      f(
        "links",
        "Custom links (one Label | /pages/slug or HTTPS URL per line)",
        "list",
      ),
      f("socialVisibility", "Social links", "select", ["Show", "Hide"]),
      f("resumeVisibility", "Resume link", "select", ["Show", "Hide"]),
      f("resumeLabel", "Resume link text"),
      f("backToTopVisibility", "Back to top link", "select", ["Show", "Hide"]),
      f("backToTopLabel", "Back to top text"),
      f("revealEffect", "Footer entrance effect", "select", [
        "Use website setting",
        "Slide up",
        "Fade",
        "Slide left",
        "Zoom",
        "None",
      ]),
      f("animationSpeed", "Footer entrance speed", "select", [
        "Use website setting",
        "Fast",
        "Standard",
        "Slow",
      ]),
      f("linkEffect", "Footer link hover effect", "select", [
        "Accent",
        "Underline",
        "Glow",
        "None",
      ]),
    ],
  },
  page: {
    label: "Pages",
    fields: [
      f("layout", "Page design", "select", [
        "Editorial",
        "Skills",
        "Side hustles",
        "Social links",
        "About",
        "Projects",
        "Experience",
        "Education",
        "Credentials",
        "Writing",
        "Contact",
        "Resume",
        "Now",
      ]),
      f("eyebrow", "Heading label"),
      f("description", "Page introduction", "textarea"),
      f("sectionHeading", "Content section heading"),
      f(
        "cards",
        "Feature cards (Title | Description | comma-separated tags | /path or HTTPS link)",
        "list",
      ),
      f(
        "body",
        "Page content (separate paragraphs with a blank line)",
        "textarea",
      ),
      f("image", "Cover image", "asset"),
      f("imageAlt", "Cover image description"),
      f("gallery", "Image gallery", "assets"),
      f("showInNavigation", "Show in website navigation", "checkbox"),
      f("navigationLabel", "Navigation label (optional)"),
      f("metaDescription", "SEO description", "textarea"),
      f("ctaLabel", "Button label (optional)"),
      f("ctaUrl", "Button link", "url"),
    ],
  },
  profile: {
    label: "Profile & about",
    singleton: true,
    fields: [
      f("name", "Full name"),
      f("role", "Professional role"),
      f("tagline", "Hero headline"),
      f("introduction", "Introduction", "textarea"),
      f("bio", "About you", "textarea"),
      f("portrait", "Portrait", "asset"),
      f("heroPortrait", "Hero spotlight portrait", "asset"),
      f("availability", "Availability label"),
      f("availabilityStatus", "Availability status", "select", [
        "Let’s connect",
        "Open to internships",
        "Available for freelance projects",
        "Open to collaboration",
        "Currently unavailable",
      ]),
      f("availabilityNote", "Availability details", "textarea"),
      f("location", "Location"),
      f("organization", "Current organization"),
      f("interests", "Interests", "list"),
      f("values", "Working philosophy", "list"),
      f("milestones", "Career milestones", "list"),
      f("stats", "Statistics (one label: value per line)", "list"),
    ],
  },
  post: {
    label: "Blog posts",
    fields: [
      f("excerpt", "Article introduction", "textarea"),
      f(
        "body",
        "Article content (Markdown: headings, lists, links, and fenced code)",
        "textarea",
      ),
      f("category", "Category"),
      f("tags", "Tags", "list"),
      f("publishedAt", "Publication date", "date"),
      f("author", "Author (optional)"),
      f("image", "Cover image", "asset"),
      f("imageAlt", "Cover image description"),
      f("metaDescription", "SEO description", "textarea"),
    ],
  },
  project: {
    label: "Projects",
    fields: [
      f("description", "Short description", "textarea"),
      f("detail", "Detailed description", "textarea"),
      f("problem", "The challenge", "textarea"),
      f("solution", "The solution", "textarea"),
      f("objective", "Project objective", "textarea"),
      f("audience", "Intended audience"),
      f("designProcess", "Design process", "textarea"),
      f("futureImprovements", "Future improvements", "textarea"),
      f("architecture", "Technical architecture", "textarea"),
      f("challenges", "Implementation challenges", "textarea"),
      f("results", "Results (verified only)", "textarea"),
      f("lessons", "Lessons learned", "textarea"),
      f("features", "Features", "list"),
      f("technologies", "Technology stack", "list"),
      f("category", "Category"),
      f("workType", "Project collection", "select", [
        "Personal",
        "Client",
        "Business",
      ]),
      f("clientName", "Client / brand name (optional)"),
      f("role", "Your contribution (optional)"),
      f("scope", "Current scope & limitations", "textarea"),
      f(
        "architectureLayers",
        "Architecture layers (Layer | Responsibility | Technology)",
        "list",
      ),
      f(
        "technicalDecisions",
        "Engineering decisions (Decision | Reason)",
        "list",
      ),
      f("documentationUrl", "Technical documentation / README", "url"),
      f("screenshot", "Desktop screenshot"),
      f("mobileScreenshot", "Mobile screenshot"),
      f("detailScreenshot", "Detail screenshot"),
      f("family", "Unique product name (groups versions)"),
      f("checkedAt", "Deployment checked on", "date"),
      f("thumbnail", "Thumbnail", "asset"),
      f("gallery", "Gallery", "assets"),
      f("video", "Demo video URL", "url"),
      f("liveUrl", "Public Vercel URL", "url"),
      f("githubUrl", "Source repository", "url"),
      f("projectStatus", "Project status", "select", [
        "In progress",
        "Completed",
        "Maintained",
      ]),
      f("startDate", "Start date", "date"),
      f("endDate", "Completion date", "date"),
    ],
  },
  skillCategory: {
    label: "Skill categories",
    fields: [
      f("description", "Description", "textarea"),
      f("url", "Related project or source", "url"),
    ],
  },
  skill: {
    label: "Skills",
    fields: [
      f("category", "Category slug"),
      f("description", "Context / experience", "textarea"),
      f("proficiency", "Proficiency (optional, 0–100)", "number"),
    ],
  },
  experience: {
    label: "Experience",
    fields: [
      f("organization", "Organization"),
      f("employmentType", "Employment type"),
      f("startDate", "Start date", "date"),
      f("endDate", "End date", "date"),
      f("current", "Current position", "checkbox"),
      f("responsibilities", "Responsibilities", "list"),
      f("achievements", "Key achievements", "list"),
      f("technologies", "Technologies", "list"),
      f("logo", "Organization logo", "asset"),
    ],
  },
  education: {
    label: "Education",
    fields: [
      f("institution", "Institution"),
      f("course", "Course / qualification"),
      f("startDate", "Start date", "date"),
      f("endDate", "End date", "date"),
      f("description", "Description", "textarea"),
    ],
  },
  certification: {
    label: "Certifications",
    fields: [
      f("provider", "Provider"),
      f("issueDate", "Issue date", "date"),
      f("expirationDate", "Expiration date", "date"),
      f("credentialId", "Credential ID"),
      f("credentialUrl", "Verification URL", "url"),
      f("attachment", "Certificate", "asset"),
    ],
  },
  achievement: {
    label: "Achievements",
    fields: [
      f("category", "Category"),
      f("date", "Date", "date"),
      f("description", "Description", "textarea"),
      f("url", "Related link", "url"),
      f("image", "Image", "asset"),
    ],
  },
  social: {
    label: "Social links",
    fields: [
      f("url", "Profile URL", "url"),
      f("handle", "Display handle"),
      f("description", "Profile introduction", "textarea"),
    ],
  },
  contact: {
    label: "Contact details",
    singleton: true,
    fields: [
      f("heading", "Heading"),
      f("description", "Introduction", "textarea"),
      f("email", "Public email"),
      f("location", "Location"),
    ],
  },
  navigation: {
    label: "Navigation",
    fields: [f("href", "Link (section anchor or HTTPS URL)")],
  },
  homepage: {
    label: "Homepage",
    singleton: true,
    fields: [
      ...[
        "about",
        "projects",
        "skills",
        "experience",
        "education",
        "certification",
        "achievement",
        "side-hustles",
        "credentials",
        "writing",
        "now",
        "socials",
        "resume",
      ].flatMap((section) => [
        f(`${section}Heading`, `${section} heading`),
        f(`${section}Label`, `${section} eyebrow`),
        f(`${section}Description`, `${section} introduction`, "textarea"),
      ]),
      f("eyebrow", "Hero eyebrow"),
      f("heroHeadline", "Hero headline (comma separates lines)"),
      f("heroDescription", "Hero introduction", "textarea"),
      f("directoryHeading", "Chapter directory heading"),
      f("directoryDescription", "Chapter directory introduction", "textarea"),
      f("evidenceStatement", "Project summary statement", "textarea"),
      f("approachHeading", "How I build heading"),
      f("approachDescription", "How I build introduction", "textarea"),
      f("approachSteps", "Approach steps (Title | Description)", "list"),
      f("primaryCta", "Primary CTA"),
      f("secondaryCta", "Resume CTA"),
      f(
        "sections",
        "Visible sections in order (about, projects, skills, side-hustles, experience, education, credentials, certification, achievement, writing, now, socials, resume, approach, contact)",
        "list",
      ),
    ],
  },
  theme: {
    label: "Theme",
    singleton: true,
    fields: [
      f("accent", "Accent", "select", ["cyan", "violet", "mint"]),
      f("enable3d", "Enable interactive 3D", "checkbox"),
      f("motion", "Enable motion", "checkbox"),
    ],
  },
  seo: {
    label: "SEO",
    singleton: true,
    fields: [
      f("description", "Meta description", "textarea"),
      f("image", "Social preview image", "asset"),
    ],
  },
  settings: {
    label: "Website settings",
    singleton: true,
    fields: [
      f("footer", "Footer statement"),
      f("copyright", "Copyright name"),
      f("analytics", "Count resume downloads", "checkbox"),
      f("websiteTheme", "Website theme", "select", [
        "Pearl",
        "Midnight",
        "Slate",
        "Plum",
        "Forest",
      ]),
      f("accent", "Accent color", "select", [
        "cyan",
        "violet",
        "mint",
        "rose",
        "amber",
      ]),
      f("bodyFont", "Body font", "select", [
        "Inter",
        "Space Grotesk",
        "System",
        "Georgia",
        "Monospace",
      ]),
      f("headingFont", "Heading font", "select", [
        "Space Grotesk",
        "Inter",
        "System",
        "Georgia",
        "Monospace",
      ]),
      f("fontSize", "Font size", "select", [
        "Small",
        "Standard",
        "Large",
        "Extra large",
      ]),
      f("contentWidth", "Content width", "select", [
        "Compact",
        "Standard",
        "Wide",
      ]),
      f("corners", "Card corners", "select", ["Sharp", "Soft", "Rounded"]),
      f("sectionSpacing", "Section spacing", "select", [
        "Compact",
        "Comfortable",
        "Spacious",
      ]),
      f("readingSpacing", "Paragraph line spacing", "select", [
        "Standard",
        "Relaxed",
        "Airy",
      ]),
      f("buttonStyle", "Button style", "select", ["Soft", "Pill", "Square"]),
      f("cardStyle", "Card surface", "select", [
        "Subtle",
        "Elevated",
        "Outline",
      ]),
      f("backgroundEffect", "Background effect", "select", [
        "Glow",
        "Plain",
        "Grid",
      ]),
      f("projectColumns", "Project grid columns on desktop", "select", [
        "Two",
        "Three",
        "One",
      ]),
      f("headerBehavior", "Header behavior", "select", ["Normal", "Sticky"]),
      f("motionPreference", "Animation preference", "select", [
        "Use theme setting",
        "Reduced motion",
      ]),
      f("brandSubtitle", "Brand subtitle (blank uses Personal Portfolio)"),
      f(
        "contactButtonLabel",
        "Header contact button text (blank uses Let’s talk)",
      ),
      f("announcement", "Announcement banner text (blank hides banner)"),
      f(
        "emailNotifications",
        "Email notifications to portfolio owner",
        "checkbox",
      ),
      f("privacyAnalytics", "Anonymous aggregate analytics", "checkbox"),
      f("bookingUrl", "Meeting booking URL (optional)", "url"),
      f("bookingNote", "Meeting availability / instructions", "textarea"),
      f("footerNote", "Footer note (blank uses default)"),
    ],
  },
} satisfies Record<
  string,
  { label: string; singleton?: boolean; fields: Field[] }
>;
export type Kind = keyof typeof modules;
export const kinds = Object.keys(modules) as Kind[];
export const kindSchema = z.enum(kinds as [Kind, ...Kind[]]);
export const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid identifier");
export const safeUrl = z
  .string()
  .max(2048)
  .refine((s) => {
    if (!s) return true;
    try {
      const u = new URL(s);
      return u.protocol === "https:" && !u.username && !u.password;
    } catch {
      return false;
    }
  }, "Use a complete HTTPS URL");
export const slugSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens",
  );
export function dataSchema(kind: Kind) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of modules[kind].fields as Field[]) {
    let rule: z.ZodType = z
      .string()
      .trim()
      .max(field.type === "textarea" ? 12000 : 500)
      .default("");
    if (field.type === "url") rule = safeUrl.default("");
    if (field.type === "asset")
      rule = z.union([objectId, z.literal("")]).default("");
    if (field.type === "assets") rule = z.array(objectId).max(20).default([]);
    if (field.type === "list")
      rule = z.array(z.string().trim().min(1).max(500)).max(40).default([]);
    if (field.type === "number") rule = z.number().min(0).max(100).optional();
    if (field.type === "checkbox") rule = z.boolean().default(false);
    if (field.type === "date")
      rule = z
        .string()
        .refine(
          (s) =>
            s === "" ||
            (/^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s))),
          "Invalid date",
        )
        .default("");
    if (field.type === "select")
      rule = z.enum(field.options as [string, ...string[]]).optional();
    shape[field.key] = rule;
  }
  if (kind === "navigation")
    shape.href = z
      .string()
      .regex(/^(#[a-z][a-z0-9-]*|https:\/\/[^\s]+)$/)
      .max(2048);
  if (kind === "project") {
    const previewImage = z
      .union([
        z.literal(""),
        z
          .string()
          .regex(
            /^\/project-previews\/[a-z0-9-]+\/(desktop|mobile|detail)\.webp$/,
          ),
        safeUrl,
      ])
      .default("");
    shape.screenshot = previewImage;
    shape.mobileScreenshot = previewImage;
    shape.detailScreenshot = previewImage;
    shape.family = z.union([slugSchema, z.literal("")]).default("");
  }
  if (kind === "page")
    shape.cards = z
      .array(
        z
          .string()
          .trim()
          .max(500)
          .refine((line) => {
            const parts = line.split("|").map((s) => s.trim());
            if (parts.length !== 4 || !parts[0] || !parts[1]) return false;
            return (
              !parts[3] ||
              /^\/(?!\/)[a-zA-Z0-9/#?=&%_.~-]*$/.test(parts[3]) ||
              safeUrl.safeParse(parts[3]).success
            );
          }, "Use Title | Description | tags | /path or a complete HTTPS URL"),
      )
      .max(20)
      .default([]);
  if (kind === "contact")
    shape.email = z.union([z.email(), z.literal("")]).default("");
  if (kind === "footer")
    shape.links = z
      .array(
        z
          .string()
          .trim()
          .max(500)
          .refine((line) => {
            const parts = line.split("|");
            if (parts.length !== 2 || !parts[0].trim()) return false;
            const href = parts[1].trim();
            if (
              /^\/(?!\/)[a-zA-Z0-9/#?=&%_.~-]*$/.test(href) ||
              /^#[a-zA-Z][\w-]*$/.test(href)
            )
              return true;
            return !!href && safeUrl.safeParse(href).success;
          }, "Use Label | /pages/slug or Label | https://example.com"),
      )
      .max(20)
      .default([]);
  if (kind === "homepage")
    shape.sections = z
      .array(
        z.enum([
          "about",
          "projects",
          "skills",
          "side-hustles",
          "credentials",
          "writing",
          "now",
          "socials",
          "approach",
          "experience",
          "education",
          "certification",
          "achievement",
          "resume",
          "contact",
        ]),
      )
      .max(15)
      .refine((a) => new Set(a).size === a.length, "Sections must be unique");
  return z.strictObject(shape);
}
export const entrySchema = z.strictObject({
  title: z.string().trim().min(1).max(160),
  slug: slugSchema,
  status: z.enum(["draft", "published", "archived"]),
  order: z.number().int().min(0).max(100000),
  featured: z.boolean(),
  data: z.record(z.string(), z.unknown()),
  revision: z.number().int().positive().optional(),
});
export type EntryData = Record<
  string,
  string | number | boolean | string[] | undefined
>;
export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  slug: string;
  status: string;
  order: number;
  featured: boolean;
  data: EntryData;
  revision: number;
};
export function assetReferences(kind: Kind, data: EntryData) {
  return (modules[kind].fields as Field[]).flatMap((f) =>
    f.type === "asset"
      ? data[f.key]
        ? [String(data[f.key])]
        : []
      : f.type === "assets"
        ? ((data[f.key] as string[]) ?? [])
        : [],
  );
}
export { text, list } from "./entry-data";
export { contactSchema } from "./contact-validation";
