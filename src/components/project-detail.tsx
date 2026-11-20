import { ProjectEngineering } from "./project-engineering";
import { PageLink as Link } from "./page-link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Monitor,
  Smartphone,
  Github,
  ExternalLink,
} from "lucide-react";
import { text, list, type Entry } from "@/lib/entry-data";
import { projectImage } from "@/lib/project-presentation";
import { SaveProject, ShareProject } from "./project-tools";
export function ProjectDetail({
  p,
  preview = false,
  related = [],
}: {
  p: Entry;
  preview?: boolean;
  related?: Entry[];
}) {
  const data = p.data,
    cover = projectImage(p),
    live = text(data, "liveUrl"),
    source = text(data, "githubUrl");
  const workType = text(data, "workType") || "Personal";
  const back = preview
    ? "/admin/preview#projects"
    : workType === "Personal"
      ? "/#personal-projects"
      : "/#client-projects";
  const features = list(data, "features"),
    stack = list(data, "technologies");
  const date = text(data, "checkedAt");
  const sections = [
    ["overview", "The idea", text(data, "detail")],
    ["challenge", "The challenge", text(data, "problem")],
    ["objective", "The objective", text(data, "objective")],
    ["role", "My contribution", text(data, "role")],
    ["approach", "The approach", text(data, "solution")],
    ["design-process", "Design process", text(data, "designProcess")],
    ["scope", "Current scope", text(data, "scope")],
    ["architecture", "Technical architecture", text(data, "architecture")],
    ["challenges", "Implementation challenges", text(data, "challenges")],
    ["results", "Results", text(data, "results")],
    ["lessons", "Lessons learned", text(data, "lessons")],
    ["future", "Future improvements", text(data, "futureImprovements")],
  ].filter((s) => s[2]);
  let domain = "Live deployment";
  try {
    if (live) domain = new URL(live).hostname;
  } catch {}
  return (
    <main className="shell project-detail case-study">
      <Link className="case-back" href={back}>
        <ArrowLeft size={16} /> Back to projects
      </Link>
      <header className="case-heading">
        <span className="eyebrow">
          {workType.toUpperCase()} PROJECT / {text(data, "category")}
        </span>
        <h1>{p.title}</h1>
        <p className="detail-lead">{text(data, "description")}</p>
        <div className="case-actions">
          {!preview && (
            <>
              <SaveProject slug={p.slug} title={p.title} />
              <ShareProject />
            </>
          )}
          {live && (
            <a
              className="button"
              href={live}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit live website
              <ArrowUpRight size={18} />
            </a>
          )}
          {source && (
            <a
              className="button secondary"
              href={source}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} />
              View source
            </a>
          )}
          {preview && <span className="badge">PRIVATE PREVIEW</span>}
        </div>
        <div className="case-facts">
          <div>
            <span>Collection</span>
            <strong>{workType} project</strong>
          </div>
          <div>
            <span>Focus</span>
            <strong>{text(data, "category") || "Web experience"}</strong>
          </div>
          {text(data, "clientName") && (
            <div>
              <span>Brand</span>
              <strong>{text(data, "clientName")}</strong>
            </div>
          )}
          {text(data, "role") && (
            <div>
              <span>Contribution</span>
              <strong>{text(data, "role")}</strong>
            </div>
          )}
          {date && (
            <div>
              <span>Public page checked</span>
              <time dateTime={date}>{date}</time>
            </div>
          )}
          {text(data, "projectStatus") && (
            <div>
              <span>Status</span>
              <strong>{text(data, "projectStatus")}</strong>
            </div>
          )}
          {text(data, "audience") && (
            <div>
              <span>Intended audience</span>
              <strong>{text(data, "audience")}</strong>
            </div>
          )}
        </div>
      </header>
      {cover && (
        <figure className="case-browser">
          <div className="case-browser-bar">
            <span aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <a
              href={live || undefined}
              target="_blank"
              rel="noopener noreferrer"
            >
              {domain}
              <ExternalLink size={12} />
            </a>
            <Monitor size={14} />
          </div>
          <Image
            src={cover}
            style={
              preview ? undefined : { viewTransitionName: `project-${p.id}` }
            }
            alt={`${p.title} — desktop website screenshot`}
            width={1440}
            height={1000}
            sizes="(max-width: 760px) 100vw, 1200px"
            preload
            unoptimized={
              cover.startsWith("/api/") || cover.startsWith("https://")
            }
          />
          <figcaption>
            Desktop experience · captured from the public website
          </figcaption>
        </figure>
      )}
      <div className="case-layout">
        <aside className="case-sidebar">
          <span className="eyebrow">IN THIS CASE STUDY</span>
          <nav aria-label="Case study contents">
            {sections.map(([id, label]) => (
              <a key={id} href={"#case-" + id}>
                {label}
                <ArrowUpRight size={13} />
              </a>
            ))}
            {features.length > 0 && (
              <a href="#case-features">
                Experience highlights
                <ArrowUpRight size={13} />
              </a>
            )}
            <a href="#case-stack">
              Technology
              <ArrowUpRight size={13} />
            </a>
          </nav>
          {stack.length > 0 && (
            <div className="case-stack-summary">
              <span>BUILT WITH</span>
              <div className="tags">
                {stack.slice(0, 5).map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </aside>
        <div className="case-story">
          <ProjectEngineering data={data} />
          {sections.map(([id, label, body], i) => (
            <section key={id} id={"case-" + id}>
              <span className="eyebrow">
                0{i + 1} / {label.toUpperCase()}
              </span>
              <h2>{label}</h2>
              {body
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((paragraph, j) => (
                  <p className="pre-wrap" key={j}>
                    {paragraph}
                  </p>
                ))}
            </section>
          ))}
          {features.length > 0 && (
            <section id="case-features">
              <span className="eyebrow">THE DETAILS THAT MATTER</span>
              <h2>Experience highlights.</h2>
              <div className="case-feature-grid">
                {features.map((feature, i) => (
                  <div key={i}>
                    <Check size={17} />
                    <p>{feature}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {text(data, "detailScreenshot") && (
            <figure className="case-secondary-shot">
              <Image
                src={text(data, "detailScreenshot")}
                alt={`${p.title} — website detail screenshot`}
                width={1440}
                height={1000}
                sizes="(max-width: 760px) 100vw, 850px"
                unoptimized={text(data, "detailScreenshot").startsWith(
                  "https://",
                )}
              />
              <figcaption>A closer look at the interface.</figcaption>
            </figure>
          )}
          {text(data, "mobileScreenshot") && (
            <section className="case-mobile">
              <div>
                <span className="eyebrow">
                  <Smartphone size={14} /> THE SMALL-SCREEN VIEW
                </span>
                <h2>Designed beyond the desktop.</h2>
                <p>
                  A look at the same public experience in a mobile viewport,
                  with its navigation, content, and calls to action.
                </p>
              </div>
              <div className="case-phone">
                <Image
                  src={text(data, "mobileScreenshot")}
                  alt={`${p.title} — mobile website screenshot`}
                  width={390}
                  height={844}
                  sizes="(max-width: 760px) 75vw, 300px"
                  unoptimized={text(data, "mobileScreenshot").startsWith(
                    "https://",
                  )}
                />
              </div>
            </section>
          )}
          <section id="case-stack">
            <span className="eyebrow">THE TOOLKIT</span>
            <h2>Technology & delivery.</h2>
            <div className="case-tech-list">
              {stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
              <span>Vercel</span>
            </div>
            <p className="case-evidence-note">
              Screenshots and links document the public interface at the time
              checked. Account-only workflows and production outcomes are not
              implied by these previews.
            </p>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section className="case-related">
          <span className="eyebrow">CONTINUE EXPLORING</span>
          <h2>Another idea, made real.</h2>
          <div>
            {related.map((project) => (
              <a href={`/projects/${project.slug}`} key={project.id}>
                <span>{text(project.data, "category")}</span>
                <h3>{project.title}</h3>
                <ArrowUpRight size={20} />
              </a>
            ))}
          </div>
        </section>
      )}
      <section className="case-closing">
        <div>
          <span className="eyebrow">SEE IT FOR YOURSELF</span>
          <h2>From idea to browser.</h2>
        </div>
        <div>
          {live && (
            <a
              className="button"
              href={live}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore {p.title}
              <ArrowUpRight size={17} />
            </a>
          )}
          <Link className="text-button" href={back}>
            More projects
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
