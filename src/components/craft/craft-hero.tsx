import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  MapPin,
} from "lucide-react";
import { type Entry, text } from "@/lib/entry-data";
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
  const one = (kind: string) => entries.find((e) => e.kind === kind)?.data;
  const profile = one("profile"),
    home = one("homepage");
  const name = text(profile, "name") || "Bakki Mahesh";
  const words = name.trim().split(/\s+/);
  return (
    <section className={`shell ${styles.hero}`} aria-labelledby="hero-title">
      <div className={styles.edition}>
        <span>INDEPENDENT THINKING. THOUGHTFUL BUILDING.</span>
        <span>
          <i />
          {text(profile, "availabilityStatus") ||
            text(profile, "availability") ||
            "Let’s connect"}
        </span>
      </div>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>
          A DEVELOPER. A BUILDER. A CURIOUS MIND.
        </p>
        <h1 id="hero-title">
          {words.slice(0, -1).join(" ")}{" "}
          <span>
            {words.at(-1)}
            <b aria-hidden="true">.</b>
          </span>
        </h1>
        <p className={styles.role}>
          {text(profile, "role") || "Web Developer & Aspiring Cloud Engineer"}
        </p>
        <p className={styles.statement}>
          {text(home, "heroHeadline") ||
            "Building digital experiences, from interface to infrastructure."}
        </p>
        <p className={styles.intro}>
          {text(home, "heroDescription") ||
            "I build thoughtful web experiences and explore cloud engineering, AI, and automation."}
        </p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#projects">
            {text(home, "primaryCta") || "Explore my work"}
            <ArrowUpRight size={18} />
          </a>
          <a className={styles.secondary} href="#contact">
            Let’s connect
            <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={styles.links}>
          {entries
            .filter(
              (e) =>
                e.kind === "social" && ["github", "linkedin"].includes(e.slug),
            )
            .map((e) => (
              <a
                key={e.id}
                href={text(e.data, "url")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${e.title} (opens in a new tab)`}
              >
                {e.slug === "github" ? (
                  <Github size={16} />
                ) : (
                  <Linkedin size={16} />
                )}{" "}
                {e.title}
              </a>
            ))}
          <a href={resume ? "/api/resume" : "/pages/resume"}>
            {resume ? "Download résumé" : "View résumé"}
            <ArrowUpRight size={14} />
          </a>
          <a href="/overview">
            Quick profile overview <ArrowUpRight size={14} />
          </a>
        </div>
        <div className={styles.signals} aria-label="Explore the portfolio">
          <a href="/projects">
            <strong>
              {String(
                uniqueProjects(entries.filter((e) => e.kind === "project"))
                  .length,
              ).padStart(2, "0")}
            </strong>
            <span>
              Published projects <ArrowUpRight size={13} />
            </span>
          </a>
          <a href="/pages/about">
            <strong>01</strong>
            <span>
              The person behind them <ArrowUpRight size={13} />
            </span>
          </a>
        </div>
      </div>
      <aside className={styles.visual} aria-label={`${name} — profile`}>
        <div className={styles.frameLabel}>
          <span>THE PERSON BEHIND THE WORK</span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className={styles.portrait}>
          <span className={styles.watermark} aria-hidden="true">
            BM
          </span>
          <Image
            src={
              text(profile, "heroPortrait")
                ? `/api/media/${text(profile, "heroPortrait")}`
                : portrait
            }
            alt={`${name}, web developer and aspiring cloud engineer`}
            fill
            sizes="(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 600px"
            preload
            unoptimized={!!text(profile, "heroPortrait")}
          />
          <div className={styles.portraitCaption}>
            <span>
              DESIGN WITH INTENT.
              <br />
              BUILD WITH CURIOSITY.
            </span>
            <strong>{name}</strong>
          </div>
        </div>
        <div className={styles.profileFoot}>
          <span>
            <MapPin size={14} />
            {text(profile, "location") || "Hyderabad, India"}
          </span>
          <a href="#about">
            More about me
            <ArrowUpRight size={15} />
          </a>
        </div>
      </aside>
      <div className={styles.bottom}>
        <a href="#projects">
          <ArrowDown size={16} /> Discover the work
        </a>
        <span>INTERFACES / SOFTWARE / CLOUD / AI</span>
        <span>PORTFOLIO / {new Date().getFullYear()}</span>
      </div>
    </section>
  );
}
