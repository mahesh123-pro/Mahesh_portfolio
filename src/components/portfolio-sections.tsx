import { ConnectionOptions } from "./connection-options";
import { skillEvidence } from "@/lib/skill-evidence";
import Image from "next/image";
import {
  ArrowDownToLine,
  ArrowUpRight,
  FileText,
  MapPin,
} from "@/components/icons";
import { type Entry, type EntryData, text, list } from "@/lib/entry-data";
import { Reveal } from "./motion-system";
import { EducationJourney } from "./education-journey";
import { BuildProcess } from "./build-process";
import { HomepagePageSection } from "./homepage-pages";
import { SkillExplorer } from "./skill-explorer";
import { ProjectGallery } from "./project-gallery";
import { DeferredContactForm } from "./deferred-contact-form";
import aboutPortrait from "../../public/images/mahesh-about.png";
import { uniqueProjects } from "@/lib/project-presentation";
import { Briefcase, Code } from "@phosphor-icons/react/ssr";
type SectionProps = {
  all: (kind: string) => Entry[];
  one: (kind: string) => Entry | undefined;
  profile: EntryData | undefined;
  name: string;
  number: string;
  section: string;
  resume: boolean;
  preview?: boolean;
  nonce?: string;
  siteKey?: string;
};
const sectionHead = (
  home: EntryData | undefined,
  section: string,
  number: string,
  label: string,
  title: string,
  extra?: string,
) => (
  <div className="section-heading">
    <div>
      <span className="eyebrow">{text(home, section + "Label") || label}</span>
      <h2>{text(home, section + "Heading") || title}</h2>
    </div>
    {(text(home, section + "Description") || extra) && (
      <p>{text(home, section + "Description") || extra}</p>
    )}
  </div>
);

export function AboutSection({
  one,
  profile,
  name,
  number,
  section,
}: SectionProps) {
  return (
    <section id="about" className="section shell" key={section}>
      <Reveal>
        {sectionHead(
          one("homepage")?.data,
          section,
          number,
          "THE PERSON BEHIND THE PIXELS",
          "Curiosity. Turned into craft.",
        )}
        <div className="about-grid">
          <div className="about-portrait">
            <Image
              src={
                text(profile, "portrait")
                  ? `/api/media/${text(profile, "portrait")}`
                  : aboutPortrait
              }
              alt={`${name} — about portrait`}
              fill
              sizes="(max-width: 760px) 100vw, 35vw"
              unoptimized={!!text(profile, "portrait")}
            />
            <span className="portrait-caption">
              {text(profile, "location") && (
                <>
                  <MapPin size={13} />
                  {text(profile, "location")}
                </>
              )}
            </span>
          </div>
          <div className="about-copy">
            <h3>{text(profile, "role")}</h3>
            <p className="pre-wrap">{text(profile, "bio")}</p>
            {text(profile, "organization") && (
              <p className="mono muted">
                Currently at {text(profile, "organization")}
              </p>
            )}
            <div className="tags">
              {list(profile, "interests").map((v) => (
                <span key={v}>{v}</span>
              ))}
            </div>
            <div className="value-list">
              {list(profile, "values").map((v, i) => (
                <p key={v}>
                  <span>0{i + 1}</span>
                  {v}
                </p>
              ))}
            </div>
            {list(profile, "milestones").map((m) => (
              <p className="milestone" key={m}>
                {m}
              </p>
            ))}
          </div>
        </div>
        <div className="stats">
          {list(profile, "stats").map((s) => {
            const [label, ...v] = s.split(":");
            return (
              <div key={s}>
                <strong>{v.join(":")}</strong>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
export function ProjectsSection({
  all,
  one,
  number,
  section,
  preview,
}: SectionProps) {
  const projects = uniqueProjects(all("project"));
  const collections = [
    {
      id: "client-projects",
      title: "Client projects",
      label: "client projects",
      description:
        "Websites and applications built around the needs of real businesses.",
      href: "/client-work",
      Icon: Briefcase,
      projects: projects.filter((project) =>
        ["Client", "Business"].includes(text(project.data, "workType")),
      ),
    },
    {
      id: "personal-projects",
      title: "Personal projects",
      label: "personal projects",
      description:
        "Independent products, experiments, and ideas explored through building.",
      href: "/personal-projects",
      Icon: Code,
      projects: projects.filter(
        (project) =>
          !["Client", "Business"].includes(text(project.data, "workType")),
      ),
    },
  ];
  return (
    <section id="projects" className="section shell" key={section}>
      <Reveal>
        {sectionHead(
          one("homepage")?.data,
          section,
          number,
          "SELECTED WORK",
          "Ideas, made real.",
          "A closer look at the things I build — and the problems they solve.",
        )}
        <nav
          className="project-collection-jump"
          aria-label="Project collections"
        >
          {collections.map((collection) => (
            <a
              className="button-sm"
              key={collection.id}
              href={`#${collection.id}`}
            >
              <collection.Icon size={18} aria-hidden="true" />
              {collection.title}
              <span className="caption-3">{collection.projects.length}</span>
            </a>
          ))}
        </nav>
        {collections.map((collection) => (
          <section
            className="project-collection project-collection-separated"
            id={collection.id}
            key={collection.id}
            aria-labelledby={`${collection.id}-title`}
          >
            <Reveal>
              <div className="project-collection-heading">
                <div className="project-collection-intro">
                  <span className="project-collection-icon" aria-hidden="true">
                    <collection.Icon size={24} weight="duotone" />
                  </span>
                  <div>
                    <h3 className="heading-4" id={`${collection.id}-title`}>
                      {collection.title}
                    </h3>
                    <p className="body-3">{collection.description}</p>
                  </div>
                </div>
                <a className="section-link" href={collection.href}>
                  View all {collection.label}
                </a>
              </div>
              <ProjectGallery
                compact
                collectionLabel={collection.label}
                initialLimit={3}
                projects={collection.projects}
                preview={preview}
              />
            </Reveal>
          </section>
        ))}
        <div className="project-archive-link">
          <a className="section-link" href="/projects">
            Explore the complete project archive
          </a>
        </div>
      </Reveal>
    </section>
  );
}
export function SkillsSection({ all, one, number, section }: SectionProps) {
  return (
    <section id="skills" className="section shell" key={section}>
      <Reveal>
        {sectionHead(
          one("homepage")?.data,
          section,
          number,
          "MY TOOLKIT",
          "The right tools. A curious mind.",
        )}
        <SkillExplorer
          compact
          showAll
          groups={all("skillCategory").map((c) => ({
            id: c.id,
            slug: c.slug,
            title: c.title,
            description: text(c.data, "description"),
            url: text(c.data, "url"),
            skills: all("skill")
              .filter((s) => text(s.data, "category") === c.slug)
              .map((s) => ({
                id: s.id,
                title: s.title,
                description: text(s.data, "description"),
                projects: skillEvidence(s.title, all("project")),
              })),
          }))}
        />
        {!all("skillCategory").length && (
          <p className="empty-state">The toolkit is being curated.</p>
        )}
      </Reveal>
    </section>
  );
}
export function ExperienceSection({ all, one, number, section }: SectionProps) {
  return (
    <section id={section} className="section shell" key={section}>
      <Reveal>
        {sectionHead(
          one("homepage")?.data,
          section,
          number,
          "THE JOURNEY",
          "Always moving forward.",
        )}
        <div className="timeline">
          {all("experience").map((e) => (
            <article key={e.id}>
              <div className="timeline-date">
                {text(e.data, "startDate")} —{" "}
                {e.data.current ? "Present" : text(e.data, "endDate")}
                <span>{text(e.data, "employmentType")}</span>
              </div>
              <div>
                <span className="eyebrow">{text(e.data, "organization")}</span>
                <h3>{e.title}</h3>
                {text(e.data, "logo") && (
                  <Image
                    src={`/api/media/${text(e.data, "logo")}`}
                    width={48}
                    height={48}
                    alt={text(e.data, "organization")}
                    unoptimized
                  />
                )}
                <ul>
                  {[
                    ...list(e.data, "responsibilities"),
                    ...list(e.data, "achievements"),
                  ].map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
                <div className="tags">
                  {list(e.data, "technologies").map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        {!all("experience").length && (
          <p className="empty-state">Career stories coming soon.</p>
        )}
      </Reveal>
    </section>
  );
}
export function CredentialsSection({
  all,
  one,
  number,
  section,
}: SectionProps) {
  return (
    <section id={section} className="section shell" key={section}>
      <Reveal>
        {sectionHead(
          one("homepage")?.data,
          section,
          number,
          section.toUpperCase(),
          section === "education"
            ? "A foundation for the future."
            : section === "certification"
              ? "Learning never stands still."
              : "Moments that matter.",
        )}
        {section === "education" ? (
          <>
            <EducationJourney entries={all("education")} />
            <a className="education-more" href="/pages/education">
              Explore my education <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </>
        ) : (
          <div className="credential-grid">
            {all(section).map((e) => (
              <article className="credential" key={e.id}>
                <span className="eyebrow">
                  {text(e.data, "provider") ||
                    text(e.data, "institution") ||
                    text(e.data, "category")}
                </span>
                <h3>{e.title}</h3>
                <p>{text(e.data, "course") || text(e.data, "description")}</p>
                <p className="mono muted">
                  {text(e.data, "date") ||
                    text(e.data, "issueDate") ||
                    text(e.data, "startDate")}
                  {text(e.data, "endDate") && ` — ${text(e.data, "endDate")}`}
                </p>
                {text(e.data, "expirationDate") && (
                  <p>Expires {text(e.data, "expirationDate")}</p>
                )}
                {text(e.data, "credentialId") && (
                  <p className="mono muted">
                    ID: {text(e.data, "credentialId")}
                  </p>
                )}
                {(text(e.data, "url") || text(e.data, "credentialUrl")) && (
                  <a
                    className="text-button"
                    href={text(e.data, "url") || text(e.data, "credentialUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View details
                    <ArrowUpRight size={14} />
                  </a>
                )}
                {text(e.data, "attachment") && (
                  <a
                    className="text-button"
                    href={`/api/media/${text(e.data, "attachment")}`}
                  >
                    Download certificate
                    <ArrowDownToLine size={14} />
                  </a>
                )}
                {text(e.data, "image") && (
                  <Image
                    src={`/api/media/${text(e.data, "image")}`}
                    alt={e.title}
                    width={480}
                    height={300}
                    className="credential-image"
                    unoptimized
                  />
                )}
              </article>
            ))}
          </div>
        )}
        {section !== "education" && !all(section).length && (
          <p className="empty-state">
            New entries will appear here when published.
          </p>
        )}
      </Reveal>
    </section>
  );
}
export function ResumeSection({ section, resume }: SectionProps) {
  return (
    <section id="resume" className="shell resume-section" key={section}>
      <div>
        <FileText size={30} />
        <div>
          <span className="eyebrow">THE COMPLETE PICTURE</span>
          <h2>A little more on paper.</h2>
        </div>
      </div>
      {resume ? (
        <a className="button secondary" href="/api/resume">
          Download resume
          <ArrowDownToLine size={18} />
        </a>
      ) : (
        <span className="muted">Resume not published yet</span>
      )}
    </section>
  );
}
export function ContactSection({
  one,
  number,
  section,
  nonce,
  siteKey,
}: SectionProps) {
  return (
    <section id="contact" className="section shell" key={section}>
      <Reveal>
        <div className="contact-grid">
          <div>
            <span className="eyebrow">Open a conversation</span>
            <h2>
              {text(one("contact")?.data, "heading") ||
                "Have something in mind? Let’s build it."}
            </h2>
            <p>{text(one("contact")?.data, "description")}</p>
            {text(one("contact")?.data, "email") && (
              <a
                className="contact-email"
                href={`mailto:${text(one("contact")?.data, "email")}`}
              >
                {text(one("contact")?.data, "email")}
                <ArrowUpRight size={18} />
              </a>
            )}
            <p className="mono muted">
              {text(one("contact")?.data, "location")}
            </p>
          </div>
          <DeferredContactForm siteKey={siteKey} nonce={nonce} />
        </div>
        <ConnectionOptions />
      </Reveal>
    </section>
  );
}
export function PortfolioSections({
  entries,
  sections,
  resume,
  preview,
  nonce,
  siteKey,
}: {
  entries: Entry[];
  sections: string[];
  resume: boolean;
  preview?: boolean;
  nonce?: string;
  siteKey?: string;
}) {
  const all = (kind: string) => entries.filter((e) => e.kind === kind);
  const one = (kind: string) => all(kind)[0];
  const profile = one("profile")?.data;
  const name = text(profile, "name");
  return sections
    .filter(
      (section) =>
        preview ||
        !["education", "certification", "achievement"].includes(section) ||
        all(section).length > 0,
    )
    .filter(
      (section) =>
        preview ||
        section !== "resume" ||
        resume ||
        all("page").some((p) => text(p.data, "layout") === "Resume"),
    )
    .map((section, index) => {
      if (section === "approach") {
        const data = one("homepage")?.data;
        const steps = list(data, "approachSteps")
          .map((line) => {
            const [title, ...parts] = line.split("|");
            return { title: title.trim(), description: parts.join("|").trim() };
          })
          .filter((step) => step.title && step.description)
          .slice(0, 6);
        return (
          <BuildProcess
            key={section}
            number={String(index + 1).padStart(2, "0")}
            heading={
              text(data, "approachHeading") ||
              "Good work starts before the code."
            }
            description={
              text(data, "approachDescription") ||
              "A thoughtful path from a first conversation to a useful first version."
            }
            steps={
              steps.length
                ? steps
                : [
                    {
                      title: "Understand the idea",
                      description:
                        "Start with the people, the problem, and the outcome. Ask useful questions and turn a broad idea into a clear direction.",
                    },
                    {
                      title: "Shape the experience",
                      description:
                        "Map the flow, explore the interface, and build the details into a focused first version. Review the experience across devices as it takes shape.",
                    },
                    {
                      title: "Build, review, refine",
                      description:
                        "Connect the parts, check the interactions, and make room for feedback. Keep improving the result as the idea meets the real world.",
                    },
                  ]
            }
          />
        );
      }
      if (
        [
          "side-hustles",
          "socials",
          "experience",
          "credentials",
          "writing",
          "now",
          "resume",
        ].includes(section) &&
        all("page").some(
          (p) =>
            text(p.data, "layout") ===
            (
              {
                "side-hustles": "Side hustles",
                socials: "Social links",
                experience: "Experience",
                credentials: "Credentials",
                writing: "Writing",
                now: "Now",
                resume: "Resume",
              } as Record<string, string>
            )[section],
        )
      )
        return (
          <HomepagePageSection
            key={section}
            entries={entries}
            section={section}
            number={String(index + 1).padStart(2, "0")}
          />
        );
      const props = {
        all,
        one,
        profile,
        name,
        number: String(index + 1).padStart(2, "0"),
        section,
        resume,
        preview,
        nonce,
        siteKey,
      };
      const Component = (
        {
          about: AboutSection,
          projects: ProjectsSection,
          skills: SkillsSection,
          experience: ExperienceSection,
          education: CredentialsSection,
          certification: CredentialsSection,
          achievement: CredentialsSection,
          resume: ResumeSection,
          contact: ContactSection,
        } as Record<string, React.ComponentType<SectionProps>>
      )[section];
      return Component ? <Component key={section} {...props} /> : null;
    });
}
