import { ConnectionOptions } from "./connection-options";
import {
  ArrowUpRight,
  MapPin,
  Mail,
  ArrowDownToLine,
  Code2,
  Layers3,
  Cloud,
  Compass,
} from "@/components/icons";
import { type Entry, text, list } from "@/lib/entry-data";
import Image from "next/image";
import { EducationContent, EducationVisual } from "./education-journey";
import { Reveal } from "./motion-system";
import {
  AboutContent,
  ExperienceContent,
  CredentialsContent,
  ResumeContent,
} from "./professional-sections";
import { ProjectCollections } from "./project-collections";
import { WritingList } from "./writing-list";
import { ContactForm } from "./contact-form";
import { CopyEmail } from "./copy-email";
import { PrintButton } from "./print-button";
import profileStyles from "./profile-experience.module.scss";
export const professionalLayouts = [
  "About",
  "Projects",
  "Experience",
  "Education",
  "Credentials",
  "Writing",
  "Contact",
  "Resume",
  "Now",
];
export function ProfessionalPage({
  entry,
  entries,
  resume = false,
  nonce,
  siteKey,
}: {
  entry: Entry;
  entries: Entry[];
  resume?: boolean;
  nonce?: string;
  siteKey?: string;
}) {
  const layout = text(entry.data, "layout"),
    data = entry.data;
  const contact = entries.find((e) => e.kind === "contact")?.data;
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const email = text(contact, "email");
  const cards = list(data, "cards")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter((p) => p.length === 4);
  return (
    <>
      <Reveal>
        <header
          className={`professional-hero ${layout === "About" ? profileStyles.hero : ""}`}
        >
          <div>
            <span className="eyebrow">
              {text(data, "eyebrow") || "A CLOSER LOOK"}
            </span>
            <h1>{entry.title}</h1>
            <p className="professional-lead">{text(data, "description")}</p>
            <div className="professional-hero-links">
              {text(data, "ctaLabel") && text(data, "ctaUrl") && (
                <a className="text-button" href={text(data, "ctaUrl")}>
                  {text(data, "ctaLabel")}
                  <ArrowUpRight size={16} />
                </a>
              )}
              {layout === "Resume" && (
                <>
                  <PrintButton />
                  {resume && (
                    <a className="button" href="/api/resume">
                      Download resume
                      <ArrowDownToLine size={16} />
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
          {text(data, "image") ? (
            <Image
              className="professional-cover"
              src={`/api/media/${text(data, "image")}`}
              alt={text(data, "imageAlt") || entry.title}
              width={900}
              height={700}
              unoptimized
            />
          ) : layout === "About" ? (
            <aside
              className={profileStyles.card}
              aria-label="Profile introduction"
            >
              <span>PROFILE / A CLOSER LOOK</span>
              <h2>{text(profile, "name")}</h2>
              <p>{text(profile, "role")}</p>
              <p>
                <MapPin size={14} aria-hidden="true" />{" "}
                {text(profile, "location")}
              </p>
              <a href="/overview">
                View professional overview{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </aside>
          ) : layout === "Education" ? (
            <EducationVisual />
          ) : (
            <div className="professional-coordinate" aria-hidden="true">
              <span>
                {layout === "Projects"
                  ? "SELECTED WORK"
                  : layout === "Writing"
                    ? "NOTES & IDEAS"
                    : "BUILD / LEARN / REFINE"}
              </span>
              <div>
                <Code2 size={28} />
                <Layers3 size={28} />
                <Cloud size={28} />
              </div>
              <span>{layout.toUpperCase()} / PORTFOLIO</span>
            </div>
          )}
        </header>
      </Reveal>
      {layout !== "Resume" && layout !== "About" && text(data, "body") && (
        <div className="professional-introduction">
          {text(data, "body")
            .split(/\n\s*\n/)
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>
      )}
      {layout === "About" ? (
        <div className={profileStyles.body}>
          <AboutContent entries={entries} body={text(data, "body")} />
        </div>
      ) : layout === "Projects" ? (
        <ProjectCollections entries={entries} />
      ) : layout === "Experience" ? (
        <ExperienceContent entries={entries} />
      ) : layout === "Education" ? (
        <EducationContent
          entries={entries}
          heading={text(data, "sectionHeading")}
        />
      ) : layout === "Credentials" ? (
        <CredentialsContent entries={entries} />
      ) : layout === "Writing" ? (
        <section className="professional-section">
          <WritingList posts={entries.filter((e) => e.kind === "post")} />
          {entries.find((e) => e.kind === "social" && e.slug === "medium") && (
            <a
              className="text-button writing-medium"
              href={text(
                entries.find((e) => e.kind === "social" && e.slug === "medium")
                  ?.data,
                "url",
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              Find me on Medium <ArrowUpRight size={16} />
            </a>
          )}
        </section>
      ) : layout === "Contact" ? (
        <section className="dedicated-contact">
          <Reveal>
            <div className="contact-information">
              <span className="eyebrow">A DIRECT CONNECTION</span>
              <h2>{text(contact, "heading") || "Let’s start with a hello."}</h2>
              <p>{text(contact, "description")}</p>
              <a className="contact-email" href={`mailto:${email}`}>
                <Mail size={18} />
                {email}
              </a>
              <p className="contact-location">
                <MapPin size={16} />
                {text(contact, "location") || text(profile, "location")}
              </p>
              {email && <CopyEmail email={email} />}
              <div className="hero-socials">
                {entries
                  .filter((e) => e.kind === "social")
                  .map((s) => (
                    <a
                      href={text(s.data, "url")}
                      key={s.id}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {s.title}
                      <ArrowUpRight size={13} />
                    </a>
                  ))}
              </div>
            </div>
          </Reveal>
          <Reveal>
            <ContactForm nonce={nonce} siteKey={siteKey} />
            <ConnectionOptions />
          </Reveal>
        </section>
      ) : layout === "Resume" ? (
        <ResumeContent entries={entries} />
      ) : (
        <section className="professional-section">
          <span className="eyebrow">
            <Compass size={16} /> CURRENT DIRECTION
          </span>
          <h2>
            {text(data, "sectionHeading") || "Making room for what’s next."}
          </h2>
          <div className="now-grid">
            {cards.map(([title, description, tags, href], i) => (
              <Reveal key={title}>
                <article className="discovery-card">
                  <span className="discovery-number">0{i + 1} / IN FOCUS</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <div className="tags">
                    {tags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                  </div>
                  {href && (
                    <a className="discovery-text-link" href={href}>
                      Take a closer look <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}
      {layout !== "Resume" && list(data, "gallery").length > 0 && (
        <div className="custom-page-gallery">
          {list(data, "gallery").map((id, i) => (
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
      {layout !== "Contact" && layout !== "Resume" && (
        <Reveal>
          <section className="professional-next">
            <span className="eyebrow">KEEP EXPLORING</span>
            <h2>Good work starts with a conversation.</h2>
            <a className="button" href="/pages/contact">
              Let’s connect <ArrowUpRight size={17} />
            </a>
            <a className="text-button" href="/pages/projects">
              Explore the projects <ArrowUpRight size={16} />
            </a>
          </section>
        </Reveal>
      )}
    </>
  );
}
