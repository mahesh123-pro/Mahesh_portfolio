import { type Entry, text, list } from "@/lib/entry-data";
import { PortfolioSections } from "./portfolio-sections";
import { Navigation } from "./navigation";
import { ScrollProgress } from "./motion-system";
import { Appearance } from "./appearance";
import { SiteFooter } from "./site-footer";
import { siteNavigation } from "@/lib/site-navigation";
import { CraftHero } from "./craft/craft-hero";
import { visibleHomeSections } from "@/lib/public-sections";
import {
  PortfolioCapabilities,
  PortfolioProcess,
  PortfolioQuestions,
  PortfolioStatement,
} from "./portfolio-story";
import { searchIndex } from "@/lib/search-index";
export function Portfolio({
  entries,
  resume,
  preview = false,
  nonce,
  siteKey,
}: {
  entries: Entry[];
  resume: boolean;
  preview?: boolean;
  nonce?: string;
  siteKey?: string;
}) {
  const all = (kind: string) => entries.filter((e) => e.kind === kind);
  const one = (kind: string) => all(kind)[0]?.data;
  const profile = one("profile"),
    home = one("homepage"),
    theme = one("theme"),
    settings = one("settings"),
    animations = one("animations");
  const name = text(profile, "name") || "Your portfolio";
  const configuredSections = visibleHomeSections(
    entries,
    list(home, "sections"),
    preview,
  );
  const sections = configuredSections.length
    ? configuredSections
    : ["projects", "skills", "about", "contact"];
  const sectionProps = { entries, resume, preview, nonce, siteKey };
  const nav = siteNavigation(entries, true);
  return (
    <Appearance settings={settings} theme={theme} animations={animations}>
      <ScrollProgress />
      {preview && (
        <div className="preview-banner">
          PRIVATE PREVIEW · Includes saved drafts ·{" "}
          <a href="/admin">Back to CMS</a>
        </div>
      )}
      {text(settings, "announcement") && (
        <div className="site-announcement">
          {text(settings, "announcement")}
        </div>
      )}
      <Navigation
        searchItems={searchIndex(entries)}
        name={name}
        links={nav}
        subtitle={text(settings, "brandSubtitle") || undefined}
        contactLabel={text(settings, "contactButtonLabel") || undefined}
      />
      <main id="top" className="craft-home professional-home">
        <CraftHero entries={entries} resume={resume} />
        <PortfolioCapabilities />
        <PortfolioSections
          {...sectionProps}
          sections={sections.filter((section) => section === "projects")}
        />
        <PortfolioStatement />
        <PortfolioSections
          {...sectionProps}
          sections={["skills", "about"].filter((section) =>
            sections.includes(section),
          )}
        />
        <PortfolioSections
          {...sectionProps}
          sections={sections.filter(
            (section) =>
              !["projects", "skills", "about", "contact", "approach"].includes(
                section,
              ),
          )}
        />
        <PortfolioProcess />
        <PortfolioQuestions entries={entries} resume={resume} />
        <PortfolioSections
          {...sectionProps}
          sections={sections.filter((section) => section === "contact")}
        />
      </main>
      <SiteFooter entries={entries} resume={resume} />
    </Appearance>
  );
}
