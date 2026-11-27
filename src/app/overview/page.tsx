import Image from "next/image";
import { ArrowUpRight, MapPin } from "@/components/icons";
import { publicContent } from "@/lib/content";
import { text, list } from "@/lib/entry-data";
import { uniqueProjects } from "@/lib/project-presentation";
import { PublicFrame } from "@/components/public-frame";
import { PrintButton } from "@/components/print-button";
import portrait from "../../../public/images/maheshmain.png";
import { siteUrl } from "@/lib/http";
import styles from "@/components/portfolio-overview.module.scss";
export const metadata = {
  title: "Professional overview",
  description:
    "A concise overview of Bakki Mahesh’s profile, documented project technologies, education and selected work, with résumé and contact links.",
  alternates: { canonical: `${siteUrl()}/overview` },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const profile = entries.find((e) => e.kind === "profile")?.data,
    contact = entries.find((e) => e.kind === "contact")?.data;
  const projects = uniqueProjects(entries.filter((e) => e.kind === "project"))
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 6);
  const technologies = [
    ...new Set(
      entries
        .filter((e) => e.kind === "project")
        .flatMap((e) => list(e.data, "technologies")),
    ),
  ]
    .filter((t) => t !== "Web interface")
    .slice(0, 24);
  const name = text(profile, "name") || "Bakki Mahesh";
  const education = entries.filter((e) => e.kind === "education"),
    experience = entries.filter((e) => e.kind === "experience");
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <header className={`${styles.intro} ${styles.identity}`}>
          <div>
            <span className="eyebrow">PROFILE / AT A GLANCE</span>
            <h1>{name}</h1>
            <h2>{text(profile, "role")}</h2>
            <div className={styles.facts}>
              {text(profile, "location") && (
                <span>
                  <MapPin size={14} />
                  {text(profile, "location")}
                </span>
              )}
              {(text(profile, "availabilityStatus") ||
                text(profile, "availability")) && (
                <span>
                  {text(profile, "availabilityStatus") ||
                    text(profile, "availability")}
                </span>
              )}
            </div>
            <p>{text(profile, "introduction") || text(profile, "bio")}</p>
          </div>
          <div className={styles.portrait}>
            <Image
              src={
                text(profile, "heroPortrait")
                  ? `/api/media/${text(profile, "heroPortrait")}`
                  : portrait
              }
              alt={`${name} — profile portrait`}
              fill
              sizes="(max-width: 700px) 80vw, 300px"
              unoptimized={!!text(profile, "heroPortrait")}
            />
          </div>
        </header>
        <div className={styles.actions}>
          {resume && (
            <a className="button" href="/api/resume">
              Download résumé
              <ArrowUpRight size={16} />
            </a>
          )}
          <a className="button secondary" href="/pages/contact">
            Discuss an opportunity
            <ArrowUpRight size={16} />
          </a>
          <PrintButton />
        </div>
        {technologies.length > 0 && (
          <section className={styles.section}>
            <h2>Technologies in the work</h2>
            <p>
              Drawn from the published project documentation. Explore the case
              studies for implementation context.
            </p>
            <div className={styles.stack}>
              {technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </section>
        )}
        <section className={styles.section}>
          <h2>Selected projects</h2>
          <div className={styles.projects}>
            {projects.map((p) => (
              <article key={p.id}>
                <small>
                  {text(p.data, "workType") || "Personal"} /{" "}
                  {text(p.data, "projectStatus") || "Public preview"}
                </small>
                <h3>
                  <a href={`/projects/${p.slug}`}>
                    {p.title}
                    <ArrowUpRight size={17} />
                  </a>
                </h3>
                <p>{text(p.data, "description")}</p>
                {text(p.data, "role") && (
                  <p>Contribution: {text(p.data, "role")}</p>
                )}
                <small>
                  {list(p.data, "technologies").slice(0, 6).join(" · ")}
                </small>
              </article>
            ))}
          </div>
        </section>
        {education.length > 0 && (
          <section className={styles.section}>
            <h2>Education</h2>
            <div className={styles.education}>
              {education.map((e) => (
                <article key={e.id}>
                  <h3>{e.title}</h3>
                  <p>
                    {text(e.data, "institution")} · {text(e.data, "course")}
                  </p>
                  {(text(e.data, "startDate") || text(e.data, "endDate")) && (
                    <p>
                      {[text(e.data, "startDate"), text(e.data, "endDate")]
                        .filter(Boolean)
                        .join(" — ")}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
        {experience.length > 0 && (
          <section className={styles.section}>
            <h2>Experience</h2>
            <div className={styles.education}>
              {experience.map((e) => (
                <article key={e.id}>
                  <h3>{e.title}</h3>
                  <p>
                    {text(e.data, "organization")} ·{" "}
                    {text(e.data, "employmentType")}
                  </p>
                  <p>
                    {text(e.data, "startDate")} —{" "}
                    {e.data.current ? "Present" : text(e.data, "endDate")}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
        <section className={styles.section}>
          <h2>Start a conversation</h2>
          {text(contact, "email") && (
            <p>
              <a href={`mailto:${text(contact, "email")}`}>
                {text(contact, "email")}
              </a>
            </p>
          )}
          <div className={styles.actions}>
            {entries
              .filter(
                (e) =>
                  e.kind === "social" &&
                  ["github", "linkedin"].includes(e.slug),
              )
              .map((e) => (
                <a
                  className="button secondary"
                  href={text(e.data, "url")}
                  key={e.id}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {e.title}
                  <ArrowUpRight size={15} />
                </a>
              ))}
          </div>
        </section>
        <p className={styles.note}>
          This overview reflects the portfolio’s currently published content.
          Project status and claims are described in each case study.
        </p>
      </main>
    </PublicFrame>
  );
}
