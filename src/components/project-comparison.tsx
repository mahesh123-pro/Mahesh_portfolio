"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Link as LinkIcon,
  Search,
} from "@/components/icons";
import {
  parseProjectSelection,
  type CompareProject,
} from "@/lib/project-comparison";
import { useSavedProjects } from "./project-tools";
import styles from "./project-comparison.module.scss";

export function ProjectComparison({
  projects,
  initial,
}: {
  projects: CompareProject[];
  initial: string[];
}) {
  const [selected, setSelected] = useState(initial);
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [notice, setNotice] = useState("");
  const saved = useSavedProjects();
  useEffect(() => {
    const pop = () =>
      setSelected(
        parseProjectSelection(
          new URL(location.href).searchParams.get("projects"),
          projects.map((p) => p.slug),
        ),
      );
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [projects]);
  const update = (next: string[]) => {
    setSelected(next);
    setNotice("");
    const url = new URL(location.href);
    url.search = "";
    if (next.length) url.searchParams.set("projects", next.join(","));
    window.history.replaceState(null, "", url);
  };
  const chosen = selected.flatMap((slug) =>
    projects.filter((p) => p.slug === slug),
  );
  const filtered = projects.filter(
    (p) =>
      (!savedOnly || saved.includes(p.slug)) &&
      `${p.title} ${p.category} ${p.technologies.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const rows: { label: string; value: (p: CompareProject) => string }[] = [
    { label: "Collection", value: (p) => p.collection },
    { label: "Project status", value: (p) => p.status || "Not specified" },
    {
      label: "Technology",
      value: (p) => p.technologies.join(" · ") || "Not documented",
    },
    {
      label: "Problem",
      value: (p) => p.problem || "See the case study for context.",
    },
    {
      label: "Contribution",
      value: (p) => p.role || "Specific contribution is not documented.",
    },
    {
      label: "Current scope",
      value: (p) => p.scope || "See the case study for current scope.",
    },
  ];
  return (
    <div className={styles.workspace}>
      <div className={styles.controls}>
        <label className={styles.search}>
          <Search size={17} />
          <span className="sr-only">Search projects to compare</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a project or technology"
          />
        </label>
        <button
          className="button secondary"
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly(!savedOnly)}
        >
          Saved projects only
        </button>
        <button
          className="button secondary"
          disabled={!chosen.length}
          onClick={async () => {
            const url = new URL("/compare", location.origin);
            url.searchParams.set("projects", selected.join(","));
            try {
              await navigator.clipboard.writeText(url.href);
              setNotice(
                "Shortlist link copied. Anyone with this link can view these published projects.",
              );
            } catch {
              setNotice(`Copy this link: ${url.href}`);
            }
          }}
        >
          <LinkIcon size={15} />
          Share shortlist
        </button>
      </div>
      <div className={styles.summary}>
        <p role="status">
          {notice ||
            `${chosen.length} of 3 selected. Choose projects to compare side by side.`}
        </p>
        {chosen.length > 0 && (
          <button onClick={() => update([])}>Clear selection</button>
        )}
      </div>
      <fieldset className={styles.picker}>
        <legend className="sr-only">Choose up to three projects</legend>
        {filtered.map((project) => {
          const active = selected.includes(project.slug);
          return (
            <label
              key={project.slug}
              className={styles.option}
              data-selected={active}
            >
              <input
                type="checkbox"
                checked={active}
                disabled={!active && chosen.length === 3}
                onChange={() =>
                  update(
                    active
                      ? selected.filter((s) => s !== project.slug)
                      : [...selected, project.slug],
                  )
                }
              />
              <span>
                <strong>{project.title}</strong>
                <small>
                  {project.collection} / {project.category}
                </small>
              </span>
              {active && <Check size={16} aria-hidden="true" />}
            </label>
          );
        })}
      </fieldset>
      {!filtered.length && (
        <p className={styles.empty}>
          No projects match these filters. Save projects in the gallery or clear
          your filters to explore more.
        </p>
      )}
      {chosen.length > 0 ? (
        <section aria-labelledby="comparison-title" className={styles.results}>
          <div className={styles.resultHeading}>
            <div>
              <span className="eyebrow">THE WORK / IN CONTEXT</span>
              <h2 id="comparison-title">Different ideas. A closer look.</h2>
            </div>
            <p>
              Compare the documented scope and approach. Open a case study for
              the complete story.
            </p>
          </div>
          <div
            className={styles.tableScroll}
            role="region"
            aria-label="Project comparison table; scroll horizontally on small screens"
            tabIndex={0}
          >
            <table>
              <caption className="sr-only">
                Selected projects, technologies, contribution and current scope
              </caption>
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  {chosen.map((p) => (
                    <th scope="col" key={p.slug}>
                      {p.image && (
                        <div className={styles.preview}>
                          <Image
                            src={p.image}
                            alt={`${p.title} website preview`}
                            fill
                            sizes="340px"
                            unoptimized={
                              p.image.startsWith("/api/") ||
                              p.image.startsWith("https://")
                            }
                          />
                        </div>
                      )}
                      <a href={`/projects/${p.slug}`}>
                        {p.title}
                        <ArrowUpRight size={17} />
                      </a>
                      <p>{p.description}</p>
                      <button
                        aria-label={`Remove ${p.title} from comparison`}
                        onClick={() =>
                          update(selected.filter((s) => s !== p.slug))
                        }
                      >
                        Remove
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {chosen.map((p) => (
                      <td key={p.slug}>{row.value(p)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Explore</th>
                  {chosen.map((p) => (
                    <td key={p.slug}>
                      <a href={`/projects/${p.slug}`}>
                        Read case study <ArrowUpRight size={14} />
                      </a>
                      {p.liveUrl && (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Live website <ArrowUpRight size={14} />
                        </a>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className={styles.empty}>
          <h2>Build your own view of the work.</h2>
          <p>
            Select up to three projects above. You can share the selection using
            a single link.
          </p>
          <a href="/pages/projects">
            Browse project screenshots <ArrowUpRight size={16} />
          </a>
        </div>
      )}
    </div>
  );
}
