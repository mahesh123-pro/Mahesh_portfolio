import { type Entry, text, list } from "@/lib/entry-data";
import { PortfolioSections } from "./portfolio-sections";
import { Navigation } from "./navigation";
import { ScrollProgress } from "./motion-system";
import { Appearance } from "./appearance";
import { SiteFooter } from "./site-footer";
import { siteNavigation } from "@/lib/site-navigation";
import { CraftHero } from "./craft/craft-hero";
import { visibleHomeSections } from "@/lib/public-sections";
import { PortfolioDirectory } from "./portfolio-directory";
import { searchIndex } from "@/lib/search-index";
import profileHome from "./craft/profile-home.module.scss";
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
  const sections = visibleHomeSections(
    entries,
    list(home, "sections"),
    preview,
  );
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
      <main id="top" className={`craft-home ${profileHome.home}`}>
        <CraftHero entries={entries} resume={resume} />
        <PortfolioDirectory entries={entries} sections={sections} />
        <PortfolioSections
          entries={entries}
          sections={sections}
          resume={resume}
          preview={preview}
          nonce={nonce}
          siteKey={siteKey}
        />
      </main>
      <SiteFooter entries={entries} resume={resume} />
    </Appearance>
  );
}
