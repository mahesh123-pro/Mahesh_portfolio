import Image from "next/image";
import { PageLink as Link } from "./page-link";
import { ArrowLeft, ArrowUpRight } from "@/components/icons";
import { Appearance } from "./appearance";
import { Navigation } from "./navigation";
import { SiteFooter } from "./site-footer";
import { text, list, type Entry } from "@/lib/entry-data";
import { DiscoveryPage } from "./discovery-page";
import { ScrollProgress } from "./motion-system";
import { siteNavigation } from "@/lib/site-navigation";
import { ProfessionalPage, professionalLayouts } from "./professional-page";

export function CustomPage({
  entry,
  entries,
  preview = false,
  resume = false,
  nonce,
  siteKey,
}: {
  entry: Entry;
  entries: Entry[];
  preview?: boolean;
  resume?: boolean;
  nonce?: string;
  siteKey?: string;
}) {
  const settings = entries.find((e) => e.kind === "settings")?.data;
  const theme = entries.find((e) => e.kind === "theme")?.data;
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const links = siteNavigation(entries);
  const discovery = ["Skills", "Side hustles", "Social links"].includes(
    text(entry.data, "layout"),
  );
  const professional = professionalLayouts.includes(text(entry.data, "layout"));
  return (
    <Appearance
      settings={settings}
      theme={theme}
      animations={entries.find((e) => e.kind === "animations")?.data}
    >
      <ScrollProgress />
      {preview && (
        <div className="preview-banner">
          PRIVATE PAGE PREVIEW · {entry.status} ·{" "}
          <Link href="/admin/content/page">Back to Pages</Link>
        </div>
      )}
      {text(settings, "announcement") && (
        <div className="site-announcement">
          {text(settings, "announcement")}
        </div>
      )}
      <Navigation
        name={text(profile, "name") || "Portfolio"}
        links={links}
        subtitle={text(settings, "brandSubtitle") || undefined}
        contactLabel={text(settings, "contactButtonLabel") || undefined}
      />
      <main
        className={
          discovery
            ? "shell custom-page discovery-page"
            : professional
              ? `shell custom-page professional-page ${text(entry.data, "layout") === "Resume" ? "resume-page" : ""}`
              : "shell custom-page"
        }
      >
        <Link href="/" className="text-button">
          <ArrowLeft size={16} /> Back to portfolio
        </Link>
        {professional ? (
          <ProfessionalPage
            entry={entry}
            entries={entries}
            resume={resume}
            nonce={nonce}
            siteKey={siteKey}
          />
        ) : discovery ? (
          <DiscoveryPage entry={entry} entries={entries} />
        ) : (
          <>
            <header className="custom-page-heading">
              <span className="eyebrow">
                {preview ? "PAGE PREVIEW" : "BEYOND THE PORTFOLIO"}
              </span>
              <h1>{entry.title}</h1>
              {text(entry.data, "description") && (
                <p className="detail-lead">{text(entry.data, "description")}</p>
              )}
            </header>
            {text(entry.data, "image") && (
              <div className="custom-page-cover">
                <Image
                  src={`/api/media/${text(entry.data, "image")}`}
                  alt={text(entry.data, "imageAlt") || entry.title}
                  width={1400}
                  height={900}
                  unoptimized
                />
              </div>
            )}
            <article className="custom-page-body">
              {text(entry.data, "body")
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              {text(entry.data, "ctaLabel") && text(entry.data, "ctaUrl") && (
                <a
                  className="button"
                  href={text(entry.data, "ctaUrl")}
                  rel="noopener noreferrer"
                >
                  {text(entry.data, "ctaLabel")}
                  <ArrowUpRight size={16} />
                </a>
              )}
            </article>
            {!!list(entry.data, "gallery").length && (
              <div className="custom-page-gallery">
                {list(entry.data, "gallery").map((id, i) => (
                  <Image
                    key={id + i}
                    src={`/api/media/${id}`}
                    alt={`${entry.title} — image ${i + 1}`}
                    width={900}
                    height={700}
                    unoptimized
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
      <SiteFooter entries={entries} resume={resume} />
    </Appearance>
  );
}
