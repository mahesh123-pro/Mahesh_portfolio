import { skillEvidence } from "@/lib/skill-evidence";
import Image from "next/image";
import { PageLink as Link } from "./page-link";
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Layers3,
  Cloud,
  Github,
  Linkedin,
  Instagram,
  BookOpen,
  Globe,
  Sparkles,
  PenTool,
  Rocket,
  Check,
} from "@/components/icons";
import { type Entry, text, list } from "@/lib/entry-data";
import { projectImage } from "@/lib/project-presentation";
import { Reveal } from "./motion-system";
import { SkillExplorer } from "./skill-explorer";
import { CopyEmail } from "./copy-email";
import portrait from "../../public/images/maheshmain.png";

const socialIcons = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  medium: BookOpen,
};
const socialNames: Record<string, string> = {
  github: "Code & open source",
  linkedin: "Work & conversations",
  instagram: "Life & creative moments",
  medium: "Ideas & writing",
};
export function DiscoveryPage({
  entry,
  entries,
}: {
  entry: Entry;
  entries: Entry[];
}) {
  const layout = text(entry.data, "layout");
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const name = text(profile, "name") || "Bakki Mahesh";
  const location = text(profile, "location") || "Hyderabad, India";
  const skills = entries.filter(
    (e) => e.kind === "skill" && e.status === "published",
  );
  const socials = entries.filter(
    (e) =>
      e.kind === "social" && e.status === "published" && text(e.data, "url"),
  );
  const groups = entries
    .filter((e) => e.kind === "skillCategory" && e.status === "published")
    .map((g) => ({
      id: g.id,
      slug: g.slug,
      title: g.title,
      description: text(g.data, "description"),
      url: text(g.data, "url"),
      skills: skills
        .filter((s) => text(s.data, "category") === g.slug)
        .map((s) => ({
          id: s.id,
          title: s.title,
          description: text(s.data, "description"),
          projects: skillEvidence(s.title, entries),
        })),
    }))
    .filter((g) => g.skills.length);
  const cards = list(entry.data, "cards")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter((p) => p.length === 4);
  const pages = entries.filter(
    (e) =>
      e.kind === "page" &&
      e.status === "published" &&
      ["Skills", "Side hustles", "Social links"].includes(
        text(e.data, "layout"),
      ),
  );
  const email = text(entries.find((e) => e.kind === "contact")?.data, "email");
  const visualProjects = ["workpilot", "brmotogear", "resumeiq"]
    .map((slug) => entries.find((e) => e.kind === "project" && e.slug === slug))
    .filter((e): e is Entry => !!e && !!projectImage(e));
  return (
    <>
      <header className="discovery-hero">
        <Reveal className="discovery-hero-copy">
          <span className="eyebrow">
            {text(entry.data, "eyebrow") || "A LITTLE MORE ABOUT ME"}
          </span>
          <h1>{entry.title}</h1>
          <p className="discovery-lead">{text(entry.data, "description")}</p>
          <div className="discovery-hero-actions">
            <a className="button" href="#explore-page">
              {layout === "Skills"
                ? "Explore my toolkit"
                : layout === "Side hustles"
                  ? "Explore the possibilities"
                  : "Find me online"}
              <ArrowDown size={17} />
            </a>
            {text(entry.data, "ctaLabel") && text(entry.data, "ctaUrl") && (
              <a className="text-button" href={text(entry.data, "ctaUrl")}>
                {text(entry.data, "ctaLabel")}
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>
          <div className="discovery-caption">
            <span className="discovery-dot" />
            {layout === "Skills"
              ? "Learn. Build. Refine. Repeat."
              : layout === "Side hustles"
                ? "Independent ideas. Thoughtful execution."
                : "Good conversations start with a hello."}
          </div>
        </Reveal>
        <Reveal
          className={`discovery-visual visual-${layout === "Skills" ? "skills" : layout === "Side hustles" ? "hustles" : "social"}`}
        >
          {text(entry.data, "image") ? (
            <div className="discovery-cover">
              <Image
                src={`/api/media/${text(entry.data, "image")}`}
                alt={text(entry.data, "imageAlt") || entry.title}
                width={900}
                height={1000}
                unoptimized
              />
            </div>
          ) : layout === "Skills" ? (
            <div className="toolkit-visual">
              <div className="visual-caption">
                <span>THE WAY I BUILD</span>
                <span aria-hidden="true">✦</span>
              </div>
              {[
                {
                  Icon: Code2,
                  label: "01 / THE EXPERIENCE",
                  title: "Interface",
                  detail: "Thoughtful. Responsive. Human.",
                },
                {
                  Icon: Layers3,
                  label: "02 / THE CONNECTIONS",
                  title: "Logic & data",
                  detail: "Connecting the pieces that matter.",
                },
                {
                  Icon: Cloud,
                  label: "03 / THE NEXT CHAPTER",
                  title: "Cloud & delivery",
                  detail: "Learning what keeps it all running.",
                },
              ].map(({ Icon, label, title, detail }) => (
                <div className="toolkit-layer" key={title}>
                  <Icon size={25} />
                  <div>
                    <span>{label}</span>
                    <strong>{title}</strong>
                    <p>{detail}</p>
                  </div>
                </div>
              ))}
              <div className="visual-footer">
                <span>{groups.length} connected disciplines</span>
                <span>
                  Always evolving <Sparkles size={13} />
                </span>
              </div>
            </div>
          ) : layout === "Side hustles" ? (
            <div className="hustle-visual">
              <div className="visual-caption">
                <span>BUILT OUT OF CURIOSITY</span>
                <Sparkles size={16} />
              </div>
              <div className="hustle-stack">
                {visualProjects.map((p, i) => (
                  <div className={`hustle-mini mini-${i}`} key={p.id}>
                    <div>
                      <span className="discovery-dot" />
                      {p.title}
                      <ArrowUpRight size={13} />
                    </div>
                    <Image
                      src={projectImage(p)}
                      alt={`${p.title} project preview`}
                      width={600}
                      height={417}
                      sizes="(max-width: 760px) 80vw, 350px"
                      unoptimized={
                        projectImage(p).startsWith("/api/") ||
                        projectImage(p).startsWith("https://")
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="visual-footer">
                <span>Ideas deserve a first version.</span>
                <Rocket size={17} />
              </div>
            </div>
          ) : (
            <div className="social-visual">
              <div className="visual-caption">
                <span>THE PERSON BEHIND THE PIXELS</span>
                <span aria-hidden="true">✦</span>
              </div>
              <div className="social-portrait">
                <Image
                  src={portrait}
                  alt={name}
                  width={440}
                  height={293}
                  sizes="(max-width: 760px) 85vw, 440px"
                  preload
                />
              </div>
              <div className="social-visual-name">
                <strong>
                  {name}
                  <span>.</span>
                </strong>
                <p>Building things. Sharing the journey.</p>
              </div>
              <div className="visual-footer">
                <span>{location}</span>
                <span>
                  Let’s connect <ArrowUpRight size={14} />
                </span>
              </div>
            </div>
          )}
        </Reveal>
      </header>
      <nav
        className="discovery-page-tabs"
        aria-label="Explore more about Mahesh"
      >
        {pages.map((p) => (
          <Link
            href={`/pages/${p.slug}`}
            key={p.id}
            aria-current={p.id === entry.id ? "page" : undefined}
          >
            {text(p.data, "navigationLabel") || p.title}
            <ArrowUpRight size={14} />
          </Link>
        ))}
      </nav>
      <section className="discovery-content" id="explore-page">
        <Reveal>
          <div className="discovery-section-title">
            <div>
              <span className="eyebrow">
                {layout === "Skills"
                  ? "THE TOOLKIT"
                  : layout === "Side hustles"
                    ? "BEYOND THE DAY-TO-DAY"
                    : "ELSEWHERE ON THE INTERNET"}
              </span>
              <h2>{text(entry.data, "sectionHeading")}</h2>
            </div>
            <div className="discovery-body-copy">
              {text(entry.data, "body")
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
            </div>
          </div>
        </Reveal>
        {layout === "Skills" ? (
          <SkillExplorer groups={groups} />
        ) : layout === "Side hustles" ? (
          <div className="hustle-grid">
            {cards.map(([title, description, tags, href], i) => {
              const Icon = [Code2, Rocket, BookOpen, PenTool][i % 4];
              return (
                <Reveal key={title} className="discovery-reveal">
                  <article className="hustle-card discovery-card">
                    <div className="discovery-card-top">
                      <span className="discovery-icon">
                        <Icon size={24} />
                      </span>
                      <span className="discovery-number">
                        0{i + 1} / EXPLORATION
                      </span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <div className="tags">
                      {tags
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                    </div>
                    {href && (
                      <a
                        className="discovery-text-link"
                        href={href}
                        rel="noopener noreferrer"
                      >
                        {href.includes("/projects/")
                          ? "Explore the work"
                          : "Let’s explore this"}
                        <ArrowUpRight size={17} />
                      </a>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="social-grid">
            {socials.map((social, i) => {
              const Icon =
                socialIcons[social.slug as keyof typeof socialIcons] || Globe;
              let handle = text(social.data, "handle");
              if (!handle) {
                try {
                  handle = new URL(text(social.data, "url")).pathname
                    .replace(/^\//, "")
                    .replace(/\/$/, "");
                } catch {
                  handle = social.title;
                }
              }
              return (
                <Reveal key={social.id} className="discovery-reveal">
                  <a
                    className="social-card discovery-card"
                    href={text(social.data, "url")}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <div className="discovery-card-top">
                      <span className="discovery-icon">
                        <Icon size={26} />
                      </span>
                      <span className="social-open">
                        <ArrowUpRight size={21} />
                      </span>
                    </div>
                    <span className="social-card-label">
                      {socialNames[social.slug] || `0${i + 1} / CONNECT`}
                    </span>
                    <h3>{social.title}</h3>
                    <span className="social-handle">{handle}</span>
                    <p>{text(social.data, "description")}</p>
                    <span className="social-card-bottom">
                      Visit profile
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRight size={15} />
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
      {list(entry.data, "gallery").length > 0 && (
        <Reveal>
          <div className="custom-page-gallery discovery-gallery">
            {list(entry.data, "gallery").map((id, i) => (
              <Image
                key={id + i}
                src={`/api/media/${id}`}
                alt={`${entry.title} — gallery image ${i + 1}`}
                width={900}
                height={700}
                unoptimized
              />
            ))}
          </div>
        </Reveal>
      )}
      {layout === "Side hustles" && (
        <Reveal>
          <section className="discovery-process">
            <div>
              <span className="eyebrow">HOW IT STARTS</span>
              <h2>
                A little clarity.
                <br />A lot of possibility.
              </h2>
            </div>
            <ol>
              {[
                "Share the idea and the people it’s for.",
                "Shape a focused scope and a useful first version.",
                "Build, review, and make the details count.",
              ].map((step, i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  <p>{step}</p>
                  <Check size={16} />
                </li>
              ))}
            </ol>
          </section>
        </Reveal>
      )}
      <Reveal>
        <section className="discovery-closing">
          <div>
            <span className="eyebrow">
              {layout === "Social links"
                ? "PREFER A DIRECT HELLO?"
                : "HAVE SOMETHING IN MIND?"}
            </span>
            <h2>
              {layout === "Skills"
                ? "Put the toolkit to work."
                : layout === "Side hustles"
                  ? "Let’s give your idea a beginning."
                  : "Let’s make a connection."}
            </h2>
            <p>
              {layout === "Social links"
                ? "For collaborations, freelance work, or a thoughtful conversation."
                : "Tell me what you’re thinking. We’ll take it from there."}
            </p>
          </div>
          <div className="discovery-closing-actions">
            <Link className="button" href="/#contact">
              Start a conversation
              <ArrowUpRight size={17} />
            </Link>
            {email && <CopyEmail email={email} />}
          </div>
        </section>
      </Reveal>
    </>
  );
}
