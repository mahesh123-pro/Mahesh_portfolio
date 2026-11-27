import { Journey } from "./craft/journey";
import Image from "next/image";
import {
  ArrowUpRight,
  GraduationCap,
  BriefcaseBusiness,
  ShieldCheck,
  Compass,
  Heart,
  FileCheck2,
} from "@/components/icons";
import { type Entry, text, list } from "@/lib/entry-data";
import { EducationJourney } from "./education-journey";
import { Reveal } from "./motion-system";
import { uniqueProjects } from "@/lib/project-presentation";
import aboutPortrait from "../../public/images/mahesh-about.png";
import { SkillsShowcase } from "./skills-showcase";

export function EntryTimeline({ entries }: { entries: Entry[] }) {
  return (
    <div className="professional-timeline">
      {entries.map((e) => (
        <Reveal key={e.id}>
          <article className="professional-timeline-item">
            <span className="timeline-marker" />
            <div className="timeline-date">
              {text(e.data, "startDate")}
              {text(e.data, "current") || e.data.current
                ? " — Present"
                : text(e.data, "endDate")
                  ? ` — ${text(e.data, "endDate")}`
                  : ""}
            </div>
            <h3>{e.title}</h3>
            <p className="timeline-organization">
              {text(e.data, "organization") || text(e.data, "institution")}
            </p>
            {text(e.data, "description") && (
              <p>{text(e.data, "description")}</p>
            )}
            {list(e.data, "responsibilities").length > 0 && (
              <ul>
                {list(e.data, "responsibilities").map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {list(e.data, "achievements").length > 0 && (
              <ul>
                {list(e.data, "achievements").map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <div className="tags">
              {list(e.data, "technologies").map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
export function AboutContent({
  entries,
  body,
}: {
  entries: Entry[];
  body?: string;
}) {
  const p = entries.find((e) => e.kind === "profile")?.data;
  return (
    <>
      <section className="about-story professional-split">
        <Reveal>
          <div className="about-page-portrait">
            <Image
              src={aboutPortrait}
              alt={text(p, "name") || "Portfolio portrait"}
              width={1344}
              height={768}
              sizes="(max-width:760px) 100vw, 550px"
            />
            <div>
              <span>BASED IN</span>
              <strong>{text(p, "location")}</strong>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <span className="eyebrow">THE PERSON BEHIND THE WORK</span>
          <h2>
            Curious by nature.
            <br />A builder by choice.
          </h2>
          {(body || text(p, "bio"))
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          <div className="about-interest-list">
            {list(p, "interests").map((interest) => (
              <span key={interest}>{interest}</span>
            ))}
          </div>
        </Reveal>
      </section>
      <section
        className="professional-section about-skills"
        id="about-skills"
        aria-labelledby="about-skills-title"
      >
        <Reveal>
          <div className="section-heading">
            <div>
              <span className="eyebrow">My skill set</span>
              <h2 className="heading-2" id="about-skills-title">
                The skills behind the work.
              </h2>
            </div>
            <p className="body-3">
              Explore my toolkit, select a technology, and see the projects
              where I use it.
            </p>
          </div>
        </Reveal>
        <SkillsShowcase entries={entries} />
      </section>
      <section className="professional-section">
        <Reveal>
          <span className="eyebrow">HOW I THINK</span>
          <h2>A few things I build by.</h2>
        </Reveal>
        <div className="principle-grid">
          {list(p, "values").map((value, i) => {
            const Icon = i % 2 ? Heart : Compass;
            return (
              <Reveal key={value}>
                <article className="discovery-card principle-card">
                  <Icon size={25} />
                  <span className="discovery-number">
                    0{i + 1} / WORKING PHILOSOPHY
                  </span>
                  <h3>{value}</h3>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="professional-section professional-split">
        <div>
          <span className="eyebrow">
            <GraduationCap size={16} /> EDUCATION & LEARNING
          </span>
          <h2>
            The foundations.
            <br />
            And what comes next.
          </h2>
          <p>Formal study, practical projects, and room to keep learning.</p>
          <a className="text-button" href="/pages/my-skills">
            Explore the toolkit <ArrowUpRight size={16} />
          </a>
        </div>
        <div>
          <EducationJourney
            entries={entries.filter((e) => e.kind === "education")}
          />
          <a className="education-more" href="/pages/education">
            Explore my education <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
export function ExperienceContent({ entries }: { entries: Entry[] }) {
  const roles = entries.filter((e) => e.kind === "experience");
  const clients = uniqueProjects(
    entries.filter((e) => e.kind === "project" && e.data.workType === "Client"),
  );
  return (
    <>
      <Journey entries={entries} />
      {roles.length > 0 && (
        <section className="professional-section">
          <div className="professional-section-heading">
            <span className="eyebrow">
              <BriefcaseBusiness size={16} /> PROFESSIONAL ROLES
            </span>
            <h2>Work, with context.</h2>
          </div>
          {roles.length ? (
            <EntryTimeline entries={roles} />
          ) : (
            <div className="professional-empty compact">
              <BriefcaseBusiness size={27} />
              <p>
                My published client projects are collected below. Detailed role
                history will appear here as it is added.
              </p>
            </div>
          )}
        </section>
      )}
      <section className="professional-section">
        <span className="eyebrow">SELECTED CLIENT PROJECTS</span>
        <h2>Built around real needs.</h2>
        <p className="professional-section-intro">
          Project work across agriculture, commerce, professional services, and
          personal branding. Each case study describes its scope.
        </p>
        <div className="client-work-grid">
          {clients.map((p, i) => (
            <Reveal key={p.id}>
              <a
                className="discovery-card client-work-card"
                href={`/projects/${p.slug}`}
              >
                <span className="discovery-number">
                  {String(i + 1).padStart(2, "0")} / {text(p.data, "category")}
                </span>
                <h3>{p.title}</h3>
                <p>{text(p.data, "description")}</p>
                <span className="discovery-text-link">
                  Read the case study <ArrowUpRight size={16} />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
export function CredentialsContent({ entries }: { entries: Entry[] }) {
  const credentials = entries.filter((e) => e.kind === "certification"),
    achievements = entries.filter((e) => e.kind === "achievement");
  return (
    <>
      <section className="professional-section">
        <span className="eyebrow">
          <ShieldCheck size={16} /> CREDENTIALS
        </span>
        <h2>Learning, with a source.</h2>
        {credentials.length ? (
          <div className="credential-grid">
            {credentials.map((c) => (
              <Reveal key={c.id}>
                <article className="discovery-card credential-card">
                  <FileCheck2 size={27} />
                  <h3>{c.title}</h3>
                  <p>{text(c.data, "provider")}</p>
                  <dl>
                    <div>
                      <dt>Issued</dt>
                      <dd>{text(c.data, "issueDate") || "Not listed"}</dd>
                    </div>
                    {text(c.data, "expirationDate") && (
                      <div>
                        <dt>Expires</dt>
                        <dd>{text(c.data, "expirationDate")}</dd>
                      </div>
                    )}
                    {text(c.data, "credentialId") && (
                      <div>
                        <dt>Credential ID</dt>
                        <dd>{text(c.data, "credentialId")}</dd>
                      </div>
                    )}
                  </dl>
                  {text(c.data, "credentialUrl") && (
                    <a
                      className="discovery-text-link"
                      href={text(c.data, "credentialUrl")}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View issuer credential <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="professional-empty">
            <ShieldCheck size={32} />
            <h3>A place for verified learning.</h3>
            <p>
              Credential details will appear here when they are ready to share.
              In the meantime, my projects offer a closer look at what I build.
            </p>
            <a className="button secondary" href="/pages/projects">
              Explore the work <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </section>
      {achievements.length > 0 && (
        <section className="professional-section">
          <span className="eyebrow">MILESTONES</span>
          <h2>Achievements & contributions.</h2>
          <div className="credential-grid">
            {achievements.map((a) => (
              <Reveal key={a.id}>
                <article className="discovery-card">
                  <span className="eyebrow">{text(a.data, "date")}</span>
                  <h3>{a.title}</h3>
                  <p>{text(a.data, "description")}</p>
                  {text(a.data, "url") && (
                    <a className="text-button" href={text(a.data, "url")}>
                      Read more <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
export function ResumeContent({ entries }: { entries: Entry[] }) {
  const profile = entries.find((e) => e.kind === "profile")?.data,
    contact = entries.find((e) => e.kind === "contact")?.data;
  const roles = entries.filter((e) => e.kind === "experience"),
    education = entries.filter((e) => e.kind === "education"),
    credentials = entries.filter((e) => e.kind === "certification");
  const projects = uniqueProjects(
    entries.filter((e) => e.kind === "project" && e.featured),
  ).slice(0, 4);
  return (
    <article className="resume-sheet">
      <header>
        <h2>{text(profile, "name")}</h2>
        <p className="resume-role">{text(profile, "role")}</p>
        <p>
          {text(contact, "email")} · {text(profile, "location")}
        </p>
        <div className="resume-socials">
          {entries
            .filter(
              (e) =>
                e.kind === "social" && ["github", "linkedin"].includes(e.slug),
            )
            .map((s) => (
              <a key={s.id} href={text(s.data, "url")}>
                {text(s.data, "url")}
              </a>
            ))}
        </div>
      </header>
      <section>
        <h3>Profile</h3>
        <p>{text(profile, "introduction")}</p>
      </section>
      <section>
        <h3>Technical skills</h3>
        {entries
          .filter((e) => e.kind === "skillCategory")
          .map((g) => (
            <p key={g.id}>
              <strong>{g.title}:</strong>{" "}
              {entries
                .filter(
                  (e) =>
                    e.kind === "skill" && text(e.data, "category") === g.slug,
                )
                .map((e) => e.title)
                .join(" · ")}
            </p>
          ))}
      </section>
      {roles.length > 0 && (
        <section>
          <h3>Experience</h3>
          <EntryTimeline entries={roles} />
        </section>
      )}
      <section>
        <h3>Selected projects</h3>
        {projects.map((p) => (
          <div className="resume-project" key={p.id}>
            <h4>{p.title}</h4>
            <p>{text(p.data, "description")}</p>
            <p>{list(p.data, "technologies").join(" · ")}</p>
            <a href={text(p.data, "liveUrl")}>{text(p.data, "liveUrl")}</a>
          </div>
        ))}
      </section>
      {education.length > 0 && (
        <section>
          <h3>Education</h3>
          <EntryTimeline entries={education} />
        </section>
      )}
      {credentials.length > 0 && (
        <section>
          <h3>Certifications</h3>
          {credentials.map((c) => (
            <p key={c.id}>
              {c.title} — {text(c.data, "provider")}
              {text(c.data, "credentialUrl") && (
                <>
                  {" "}
                  · <a href={text(c.data, "credentialUrl")}>Credential</a>
                </>
              )}
            </p>
          ))}
        </section>
      )}
    </article>
  );
}
