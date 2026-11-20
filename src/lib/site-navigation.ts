import { visibleHomeSections } from "./public-sections";
import { type Entry, text, list } from "./registry";

export function siteNavigation(entries: Entry[], fromHome = false) {
  const pages = entries.filter(
    (e) =>
      e.kind === "page" && e.status === "published" && e.data.showInNavigation,
  );
  const replacements: Record<string, string> = {
    "#skills": "Skills",
    "#about": "About",
    "#projects": "Projects",
    "#contact": "Contact",
  };
  const links = entries
    .filter((e) => e.kind === "navigation")
    .map((e) => {
      const page = pages.find(
        (p) => text(p.data, "layout") === replacements[text(e.data, "href")],
      );
      return {
        title: page
          ? text(page.data, "navigationLabel") || page.title
          : e.title,
        href: page
          ? `/pages/${page.slug}`
          : !fromHome && text(e.data, "href").startsWith("#")
            ? `/${text(e.data, "href")}`
            : text(e.data, "href"),
      };
    });
  links.push(
    ...entries
      .filter(
        (e) =>
          e.kind === "page" &&
          e.status === "published" &&
          e.data.showInNavigation,
      )
      .map((e) => ({
        title: text(e.data, "navigationLabel") || e.title,
        href: `/pages/${e.slug}`,
      })),
  );
  const homeSections = visibleHomeSections(
    entries,
    list(entries.find((e) => e.kind === "homepage")?.data, "sections"),
  );
  const anchors: Record<string, string> = {
    About: "about",
    Projects: "projects",
    Skills: "skills",
    "Side hustles": "side-hustles",
    "Social links": "socials",
    Experience: "experience",
    Education: "education",
    Credentials: "credentials",
    Writing: "writing",
    Now: "now",
    Resume: "resume",
    Contact: "contact",
  };
  links.push(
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
  );
  return links
    .filter((link) => {
      const page = pages.find((p) => link.href === `/pages/${p.slug}`);
      const layout = page && text(page.data, "layout");
      return (
        (layout !== "Writing" && layout !== "Credentials") ||
        homeSections.includes(layout === "Writing" ? "writing" : "credentials")
      );
    })
    .filter(
      (link, index, visibleLinks) =>
        visibleLinks.findIndex((other) => other.href === link.href) === index,
    )
    .map((link) => {
      const page = pages.find((p) => link.href === `/pages/${p.slug}`);
      const section = page && anchors[text(page.data, "layout")];
      return fromHome && section && homeSections.includes(section)
        ? { ...link, href: `#${section}` }
        : link;
    })
    .sort(
      (a, b) =>
        Number(a.href.endsWith("#contact")) -
        Number(b.href.endsWith("#contact")),
    );
}
