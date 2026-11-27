import { ArrowUpRight } from "@/components/icons";
import { type Entry, text } from "@/lib/entry-data";
import styles from "./journey.module.scss";
export function Journey({ entries }: { entries: Entry[] }) {
  const education = entries.find((e) => e.kind === "education");
  const github = entries.find(
    (e) => e.kind === "social" && e.slug === "github",
  );
  return (
    <div className={styles.journey}>
      <div className={styles.intro}>
        <span className="eyebrow">A DIRECTION, TAKING SHAPE</span>
        <h3>
          From how things work
          <br />
          to what they can become.
        </h3>
        <p>
          Electronics provides the foundation. Building software gives the
          questions somewhere to go.
        </p>
        <a href="/pages/experience">
          Explore my journey
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <ol>
        {education && (
          <li>
            <span className={styles.period}>2023 — 2027 / ACADEMIC</span>
            <h3>{education.title}</h3>
            <p>
              {text(education.data, "institution") || "MLRITM"} · Electronics
              and Communication Engineering.
            </p>
            <a href="/pages/education">
              Education details
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        )}
        <li>
          <span className={styles.period}>
            INDEPENDENT WORK / WEB DEVELOPMENT
          </span>
          <h3>Learning through useful products.</h3>
          <p>
            Interfaces, web applications, and client projects. Each case study
            documents its context, stack, and current scope.
          </p>
          <a href="/pages/projects">
            Explore the case studies
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </li>
        <li>
          <span className={styles.period}>
            CURRENT DIRECTION / SELF-DIRECTED LEARNING
          </span>
          <h3>Looking beyond the interface.</h3>
          <p>
            Exploring cloud architecture, AI, and automation while continuing to
            build for the web.
          </p>
          <a
            href={github ? text(github.data, "url") : "/pages/now"}
            rel="noopener noreferrer"
          >
            Follow the work
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </li>
      </ol>
    </div>
  );
}
