import Image from "next/image";
import {
  GithubLogo,
  LinkedinLogo,
  MapPin,
  Code,
  Cloud,
  DownloadSimple,
} from "@phosphor-icons/react/ssr";
import { type Entry, text, list } from "@/lib/entry-data";
import { uniqueProjects } from "@/lib/project-presentation";
import portrait from "../../../public/images/maheshmain.png";
import styles from "./craft-hero.module.scss";

export function CraftHero({
  entries,
  resume,
}: {
  entries: Entry[];
  resume: boolean;
}) {
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const name = text(profile, "name") || "Bakki Mahesh";
  const projects = uniqueProjects(entries.filter((e) => e.kind === "project"));
  const technologies = [
    ...new Set(entries.filter((e) => e.kind === "skill").map((e) => e.title)),
  ];
  const stack = technologies.length
    ? technologies.slice(0, 6)
    : [...new Set(projects.flatMap((p) => list(p.data, "technologies")))].slice(
        0,
        6,
      );
  return (
    <section className={`shell ${styles.hero}`} aria-labelledby="hero-title">
      <div className={styles.copy}>
        <p className={`caption-1 ${styles.availability}`}>
          <span />
          {text(profile, "availabilityStatus") ||
            text(profile, "availability") ||
            "Open to a conversation"}
        </p>
        <p className={`title-2 ${styles.introduction}`}>Hello, I’m {name}.</p>
        <h1 className="heading-1" id="hero-title">
          Thoughtful interfaces.
          <br />
          Purposeful
          <br className={styles.desktopBreak} /> engineering.
        </h1>
        <p className={`title-2 ${styles.role}`}>
          {text(profile, "role") || "Web developer & aspiring cloud engineer"}
        </p>
        <p className={`body-3 ${styles.description}`}>
          I turn ideas into useful digital experiences, connecting thoughtful
          design with practical software and a growing curiosity for the cloud.
        </p>
        <div className={styles.actions}>
          <a className="button button-md" href="#contact">
            Let’s talk
          </a>
          <a className={`button-md ${styles.workLink}`} href="#projects">
            Explore my work<span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.socials}>
          {entries
            .filter(
              (e) =>
                e.kind === "social" &&
                ["github", "linkedin"].includes(e.slug) &&
                text(e.data, "url"),
            )
            .map((e) => (
              <a
                className="caption-1"
                key={e.id}
                href={text(e.data, "url")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${e.title} (opens in a new tab)`}
              >
                {e.slug === "github" ? (
                  <GithubLogo size={18} />
                ) : (
                  <LinkedinLogo size={18} />
                )}
                {e.title}
              </a>
            ))}
          <a
            className="caption-1"
            href={resume ? "/api/resume" : "/pages/resume"}
          >
            <DownloadSimple size={18} />
            {resume ? "Download résumé" : "View résumé"}
          </a>
        </div>
      </div>
      <aside
        className={styles.visual}
        aria-label={`${name}, the person behind the work`}
      >
        <div className={styles.portraitFrame}>
          <div className={styles.portraitBackdrop} aria-hidden="true" />
          <div className={styles.frameHeading}>
            <span className="caption-3">Design. Develop. Discover.</span>
            <span className="caption-4">Based in India</span>
          </div>
          <Image
            src={
              text(profile, "heroPortrait")
                ? `/api/media/${text(profile, "heroPortrait")}`
                : portrait
            }
            alt={`${name}, web developer and aspiring cloud engineer`}
            fill
            sizes="(max-width: 760px) 92vw, 45vw"
            preload
            unoptimized={!!text(profile, "heroPortrait")}
          />
          <div className={styles.nameplate}>
            <span className="heading-5">{name}</span>
            <span className="caption-1">
              <MapPin size={14} />
              {text(profile, "location") || "Hyderabad, India"}
            </span>
          </div>
        </div>
        <div className={`${styles.floatingNote} ${styles.codeNote}`}>
          <Code size={24} weight="duotone" />
          <span className="caption-3">
            Built with intent
            <span className="caption-2">From idea to interface</span>
          </span>
        </div>
        <div className={`${styles.floatingNote} ${styles.cloudNote}`}>
          <Cloud size={24} weight="duotone" />
          <span className="caption-3">
            Always exploring<span className="caption-2">Cloud & beyond</span>
          </span>
        </div>
      </aside>
      <div className={styles.bottom}>
        <div className={styles.proof}>
          <span className="heading-5">
            {projects.length ? String(projects.length).padStart(2, "0") : "↳"}
          </span>
          <span className="caption-2">
            {projects.length
              ? "projects in the portfolio"
              : "Explore the portfolio"}
            <a className="caption-3" href="/projects">
              Real ideas. Working products.
            </a>
          </span>
        </div>
        <div className={styles.stack}>
          <span className="caption-4">My everyday toolkit</span>
          <div>
            {stack.map((item) => (
              <span className="title-4" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
