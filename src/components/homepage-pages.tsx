import { Journey } from "./craft/journey";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Compass,
  FileText,
  Globe,
  Github,
  Instagram,
  Linkedin,
  PenTool,
  Rocket,
  ShieldCheck,
} from "@/components/icons";
import { type Entry, list, text } from "@/lib/entry-data";
import { Reveal } from "./motion-system";
import { EntryTimeline } from "./professional-sections";

const layouts: Record<string, string> = {
  "side-hustles": "Side hustles",
  socials: "Social links",
  experience: "Experience",
  credentials: "Credentials",
  writing: "Writing",
  now: "Now",
  resume: "Resume",
};
const symbols = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  medium: BookOpen,
};
const defaults: Record<string, string> = {
  "side-hustles": "Curiosity, put to work.",
  socials: "Around the internet.",
  experience: "Work, with purpose.",
  credentials: "Always a student.",
  writing: "Notes from the build.",
  now: "What has my attention.",
  resume: "The concise version.",
};

export function HomepagePageSection({
  entries,
  section,
  number,
}: {
  entries: Entry[];
  section: string;
  number: string;
}) {
  const page = entries.find(
    (e) => e.kind === "page" && text(e.data, "layout") === layouts[section],
  );
  if (!page) return null;
  const home = entries.find((e) => e.kind === "homepage")?.data;
  const cards = list(page.data, "cards")
    .map((line) => line.split("|").map((p) => p.trim()))
    .filter((parts) => parts.length === 4);
  const socials = entries.filter(
    (e) => e.kind === "social" && text(e.data, "url"),
  );
  const credentials = entries.filter((e) =>
    ["certification", "achievement"].includes(e.kind),
  );
  const roles = entries.filter((e) => e.kind === "experience");
  const posts = entries.filter((e) => e.kind === "post");
  const profile = entries.find((e) => e.kind === "profile");
  const medium = socials.find((e) => e.slug === "medium");
  return (
    <section
      id={section}
      className={`section shell home-chapter home-chapter-${section}`}
    >
      <Reveal>
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {number} /{" "}
              {text(home, section + "Label") ||
                text(page.data, "navigationLabel") ||
                layouts[section]}
            </span>
            <h2>
              {text(home, section + "Heading") ||
                defaults[section] ||
                page.title}
            </h2>
          </div>
          <p>
            {text(home, section + "Description") ||
              text(page.data, "description")}
          </p>
        </div>
      </Reveal>
      {(section === "side-hustles" || section === "now") && (
        <div className="home-feature-grid">
          {cards.map(([title, description, tags, href], i) => {
            const Icon = (
              section === "now"
                ? [Compass, Code2, Rocket]
                : [Code2, Rocket, BookOpen, PenTool]
            )[i % (section === "now" ? 3 : 4)];
            return (
              <Reveal key={title} delay={Math.min(i * 0.06, 0.24)}>
                <article className="home-feature-card">
                  <div className="home-feature-top">
                    <span className="home-feature-icon">
                      <Icon size={25} aria-hidden="true" />
                    </span>
                    <span>
                      {String(i + 1).padStart(2, "0")} /{" "}
                      {section === "now" ? "IN FOCUS" : "EXPLORATION"}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <div className="home-feature-tags">
                    {tags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                  </div>
                  {href && (
                    <a
                      className="home-inline-link"
                      href={href}
                      rel="noopener noreferrer"
                    >
                      Take a closer look{" "}
                      <ArrowUpRight size={17} aria-hidden="true" />
                      <span className="sr-only">: {title}</span>
                    </a>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
      {section === "socials" && (
        <div className="home-social-grid">
          {socials.map((s, i) => {
            const Icon = symbols[s.slug as keyof typeof symbols] || Globe;
            return (
              <Reveal key={s.id} delay={Math.min(i * 0.06, 0.24)}>
                <a
                  className="home-social-card"
                  href={text(s.data, "url")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon size={28} aria-hidden="true" />
                  <ArrowUpRight
                    className="home-social-arrow"
                    size={19}
                    aria-hidden="true"
                  />
                  <h3>{s.title}</h3>
                  <span className="home-social-handle">
                    {text(s.data, "handle")}
                  </span>
                  <p>{text(s.data, "description")}</p>
                  <span className="home-social-visit">
                    Visit profile <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                </a>
              </Reveal>
            );
          })}
        </div>
      )}
      {section === "experience" && (
        <>
          <Journey entries={entries} />
          {roles.length > 0 && (
            <div className="home-role-history">
              <EntryTimeline entries={roles} />
            </div>
          )}
        </>
      )}
      {section === "credentials" &&
        (credentials.length ? (
          <div className="home-feature-grid">
            {credentials.map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i * 0.06, 0.24)}>
                <article className="home-feature-card">
                  <ShieldCheck size={26} aria-hidden="true" />
                  <span className="eyebrow">
                    {text(c.data, "provider") || text(c.data, "category")}
                  </span>
                  <h3>{c.title}</h3>
                  <p>{text(c.data, "description")}</p>
                  <p>{text(c.data, "issueDate") || text(c.data, "date")}</p>
                  {text(c.data, "credentialId") && (
                    <p>Credential ID: {text(c.data, "credentialId")}</p>
                  )}
                  {(text(c.data, "credentialUrl") || text(c.data, "url")) && (
                    <a
                      className="home-inline-link"
                      href={
                        text(c.data, "credentialUrl") || text(c.data, "url")
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View source <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="home-learning-panel">
              <span className="home-feature-icon">
                <ShieldCheck size={30} aria-hidden="true" />
              </span>
              <div>
                <span className="eyebrow">LEARNING / DOCUMENTATION</span>
                <h3>A place for verified learning.</h3>
                <p>
                  {text(page.data, "body") ||
                    "Credential details will appear here when published."}
                </p>
              </div>
              <a className="home-inline-link" href="/pages/my-skills">
                Explore my skills <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        ))}
      {section === "writing" &&
        (posts.length ? (
          <div className="home-feature-grid">
            {posts.slice(0, 3).map((post, i) => (
              <Reveal key={post.id} delay={i * 0.06}>
                <article className="home-feature-card">
                  <BookOpen size={26} aria-hidden="true" />
                  <span className="eyebrow">
                    {text(post.data, "category") || "NOTES & IDEAS"}
                  </span>
                  <h3>{post.title}</h3>
                  <p>{text(post.data, "excerpt")}</p>
                  <a
                    className="home-inline-link"
                    href={`/writing/${post.slug}`}
                  >
                    Read the article{" "}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="home-learning-panel">
              <span className="home-feature-icon">
                <BookOpen size={30} aria-hidden="true" />
              </span>
              <div>
                <span className="eyebrow">IDEAS / IN PROGRESS</span>
                <h3>Room for the next idea.</h3>
                <p>
                  {text(page.data, "body") ||
                    "New articles will appear here when published."}
                </p>
              </div>
              {medium && (
                <a
                  className="home-inline-link"
                  href={text(medium.data, "url")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Find me on Medium{" "}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              )}
            </div>
          </Reveal>
        ))}
      {section === "resume" && (
        <Reveal>
          <div className="home-resume-panel">
            <div>
              <span className="eyebrow">
                <FileText size={16} aria-hidden="true" /> PROFILE / AT A GLANCE
              </span>
              <h3>{text(profile?.data, "name")}</h3>
              <p>{text(profile?.data, "role")}</p>
              <span className="home-resume-location">
                {text(profile?.data, "location")}
              </span>
            </div>
            <div>
              <span className="eyebrow">THE TOOLKIT</span>
              <div className="home-feature-tags">
                {entries
                  .filter((e) => e.kind === "skillCategory")
                  .map((c) => (
                    <span key={c.id}>{c.title}</span>
                  ))}
              </div>
              <a className="home-inline-link" href={`/pages/${page.slug}`}>
                Read, print, or save my resume{" "}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      )}
      <a className="home-chapter-more" href={`/pages/${page.slug}`}>
        Explore {text(page.data, "navigationLabel") || layouts[section]}{" "}
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </section>
  );
}
