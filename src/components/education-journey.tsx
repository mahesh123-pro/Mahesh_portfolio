import {
  ArrowUpRight,
  BookOpen,
  Code2,
  GraduationCap,
  MoveUpRight,
} from "@/components/icons";
import { type Entry, text } from "@/lib/entry-data";
import { Reveal } from "./motion-system";

export function EducationJourney({ entries }: { entries: Entry[] }) {
  if (!entries.length)
    return (
      <p className="empty-state">
        My education journey will appear here when published.
      </p>
    );
  return (
    <ol className="education-journey" aria-label="Education journey">
      {entries.map((entry, index) => {
        const start = text(entry.data, "startDate");
        const end = text(entry.data, "endDate");
        // Legacy records contain a year range in the description rather than exact dates.
        const period = start
          ? `${start}${end ? ` — ${end}` : ""}`
          : text(entry.data, "description").match(
              /\b\d{4}\s*[–—-]\s*\d{4}\b/,
            )?.[0];
        return (
          <li key={entry.id}>
            <Reveal
              delay={Math.min(index * 0.08, 0.3)}
              className="education-reveal"
            >
              <article className="education-card">
                <div className="education-rail">
                  <span className="education-node" aria-hidden="true">
                    <GraduationCap size={23} strokeWidth={1.5} />
                  </span>
                  <span className="education-index">
                    {String(index + 1).padStart(2, "0")} / EDUCATION
                  </span>
                  {period && <span className="education-period">{period}</span>}
                </div>
                <div className="education-record">
                  <div className="education-record-top">
                    <span>THE ACADEMIC FOUNDATION</span>
                    <BookOpen size={19} aria-hidden="true" />
                  </div>
                  <h3>{entry.title}</h3>
                  <p className="education-institution">
                    {text(entry.data, "institution")}
                  </p>
                  {text(entry.data, "course") &&
                    text(entry.data, "course") !== entry.title && (
                      <p className="education-course">
                        {text(entry.data, "course")}
                      </p>
                    )}
                  {text(entry.data, "description") && (
                    <p className="education-description">
                      {text(entry.data, "description")}
                    </p>
                  )}
                  <div className="education-record-footer">
                    <span>Learning, connected to making.</span>
                    <span aria-hidden="true">
                      STUDY <i /> BUILD <i /> GROW
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

export function EducationContent({
  entries,
  heading,
}: {
  entries: Entry[];
  heading?: string;
}) {
  return (
    <section className="education-content professional-section">
      <Reveal>
        <div className="education-section-heading">
          <div>
            <span className="eyebrow">EDUCATION / AN ONGOING JOURNEY</span>
            <h2>{heading || "A foundation to build on."}</h2>
          </div>
          <p>
            Formal study meets the curiosity to create, experiment, and keep
            learning.
          </p>
        </div>
      </Reveal>
      <EducationJourney
        entries={entries.filter((e) => e.kind === "education")}
      />
      <div className="education-next-grid">
        <Reveal delay={0.08}>
          <a className="education-next" href="/pages/my-skills">
            <Code2 size={24} aria-hidden="true" />
            <span className="education-next-number">01 / THE PRACTICE</span>
            <h3>See what I’m learning.</h3>
            <p>
              The technologies and tools that turn curiosity into practical
              skills.
            </p>
            <span className="education-next-link">
              Explore my toolkit <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </a>
        </Reveal>
        <Reveal delay={0.16}>
          <a className="education-next" href="/pages/projects">
            <MoveUpRight size={24} aria-hidden="true" />
            <span className="education-next-number">02 / THE APPLICATION</span>
            <h3>See what I’m building.</h3>
            <p>
              Projects, experiments, and the thinking behind the interfaces.
            </p>
            <span className="education-next-link">
              Explore the projects <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export function EducationVisual() {
  return (
    <div className="education-visual" aria-hidden="true">
      <svg viewBox="0 0 320 260" fill="none">
        <path d="M35 203H285M70 168H250M105 133H215" />
        <path
          className="education-visual-path"
          d="M52 204L112 168L172 132L235 86"
        />
        <circle cx="52" cy="204" r="6" />
        <circle cx="112" cy="168" r="6" />
        <circle cx="172" cy="132" r="6" />
        <circle cx="235" cy="86" r="6" />
      </svg>
      <div className="education-visual-cap">
        <GraduationCap size={42} strokeWidth={1.2} />
      </div>
      <span>ROOTED IN LEARNING.</span>
      <strong>Built for what’s next.</strong>
      <span className="education-visual-label">
        CURIOSITY / PRACTICE / PROGRESS
      </span>
    </div>
  );
}
