"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Download, Search } from "@/components/icons";
import { SaveProject, useSavedProjects } from "./project-tools";
import styles from "./saved-workspace.module.scss";

type Project = {
  slug: string;
  title: string;
  description: string;
  image: string;
  technologies: string[];
};
export function SavedWorkspace({ projects }: { projects: Project[] }) {
  const saved = useSavedProjects();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const collection = projects.filter((p) => saved.includes(p.slug));
  const choices = selected.filter((slug) =>
    collection.some((p) => p.slug === slug),
  );
  const visible = collection.filter((p) =>
    `${p.title} ${p.description} ${p.technologies.join(" ")}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function download() {
    const body = [
      "PORTFOLIO PROJECT SHORTLIST",
      "",
      ...collection.flatMap((p) => [
        p.title,
        p.description,
        `Technologies: ${p.technologies.join(", ") || "See case study"}`,
        `${location.origin}/projects/${p.slug}`,
        "",
      ]),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([body], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "bakki-mahesh-project-shortlist.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Shortlist download started.");
  }
  return (
    <section aria-label="Your saved projects" className={styles.workspace}>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search saved projects</span>
          <input
            type="search"
            placeholder="Search your collection"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          className="button secondary"
          disabled={!collection.length}
          onClick={download}
        >
          <Download size={15} /> Download shortlist
        </button>
        {choices.length > 0 && (
          <a className="button" href={`/compare?projects=${choices.join(",")}`}>
            Compare selected ({choices.length}) <ArrowUpRight size={15} />
          </a>
        )}
      </div>
      <p className={styles.note} role="status">
        {status ||
          `${collection.length} saved · Choose up to 3 to compare. Downloads include all saved projects.`}
      </p>
      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((p) => (
            <article key={p.slug} className={styles.card}>
              {p.image && (
                <a
                  href={`/projects/${p.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className={styles.image}
                >
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 90vw, 45vw"
                    unoptimized
                  />
                </a>
              )}
              <div className={styles.content}>
                <h2>
                  <a href={`/projects/${p.slug}`}>
                    {p.title}
                    <ArrowUpRight size={20} />
                  </a>
                </h2>
                <p>{p.description}</p>
                <div className={styles.tags}>
                  {p.technologies.slice(0, 5).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <div className={styles.actions}>
                  <SaveProject slug={p.slug} title={p.title} />
                  <label>
                    <input
                      type="checkbox"
                      aria-label={`Compare ${p.title}`}
                      checked={choices.includes(p.slug)}
                      disabled={
                        choices.length >= 3 && !choices.includes(p.slug)
                      }
                      onChange={() =>
                        setSelected(
                          choices.includes(p.slug)
                            ? choices.filter((s) => s !== p.slug)
                            : [...choices, p.slug],
                        )
                      }
                    />{" "}
                    Compare
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>
            {collection.length
              ? "No matching projects."
              : "Make room for a few favorites."}
          </h2>
          <p>
            {collection.length
              ? "Try another name or technology."
              : "Use the Save button on any project. Your selection will appear here, ready to revisit."}
          </p>
          <a href="/pages/projects" className="button secondary">
            Explore projects <ArrowUpRight size={16} />
          </a>
        </div>
      )}
      <p className={styles.note}>
        Only projects currently published on the portfolio appear here.{" "}
        <a href="/privacy">About browser storage</a>
      </p>
    </section>
  );
}
