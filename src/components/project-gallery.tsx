"use client";
import styles from "./craft/project-gallery.module.scss";
import { useEffect, useMemo, useState } from "react";
import { PageLink as Link } from "./page-link";
import Image from "next/image";
import {
  ArrowUpRight,
  MagnifyingGlass as Search,
  SquaresFour as Grid2X2,
  List,
  CaretDown,
} from "@phosphor-icons/react";
import { projectImage } from "@/lib/project-presentation";
import { Reveal } from "./motion-system";
import { type Entry, text, list } from "@/lib/entry-data";
import { SaveProject, useSavedProjects } from "./project-tools";
export function ProjectGallery({
  projects,
  preview = false,
  initialLimit = 6,
  compact = false,
  collectionLabel,
}: {
  projects: Entry[];
  preview?: boolean;
  initialLimit?: number;
  compact?: boolean;
  collectionLabel?: string;
}) {
  const [category, setCategory] = useState("All work");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState("curated");
  const [shareable, setShareable] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const saved = useSavedProjects();
  useEffect(() => {
    const enabled =
      !preview &&
      ["/projects", "/client-work", "/personal-projects"].includes(
        location.pathname,
      );
    setShareable(enabled);
    if (enabled) {
      const params = new URLSearchParams(location.search);
      const selected = params.get("category") || "All work";
      if (
        selected === "All work" ||
        projects.some((p) => text(p.data, "category") === selected)
      )
        setCategory(selected);
      setSearch((params.get("q") || "").slice(0, 120));
      if (["curated", "az", "checked"].includes(params.get("sort") || ""))
        setSort(params.get("sort")!);
      if (params.get("view") === "list") setView("list");
    }
    setReady(true);
  }, [preview, projects]);
  const categories = compact
    ? ["All work", "Personal projects", "Client work"]
    : [
        "All work",
        ...new Set(
          projects.map((p) => text(p.data, "category")).filter(Boolean),
        ),
      ];
  const filtered = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            (!savedOnly || saved.includes(p.slug)) &&
            (category === "All work" ||
              (compact &&
                category === "Personal projects" &&
                !["Client", "Business"].includes(text(p.data, "workType"))) ||
              (compact &&
                category === "Client work" &&
                ["Client", "Business"].includes(text(p.data, "workType"))) ||
              text(p.data, "category") === category) &&
            `${p.title} ${text(p.data, "description")} ${list(p.data, "technologies").join(" ")}`
              .toLowerCase()
              .includes(search.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "az"
            ? a.title.localeCompare(b.title)
            : sort === "checked"
              ? (Date.parse(text(b.data, "checkedAt")) || 0) -
                (Date.parse(text(a.data, "checkedAt")) || 0)
              : 0,
        ),
    [projects, category, search, savedOnly, saved, sort, compact],
  );
  return (
    <div className={styles.gallery} data-compact={compact || undefined}>
      <div className="gallery-toolbar">
        {collectionLabel ? (
          <span className="caption-1 gallery-collection-count" role="status">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}{" "}
            in this collection
          </span>
        ) : !compact && categories.length > 5 ? (
          <label className="gallery-category-control">
            <span className="caption-1">Project category</span>
            <span className="gallery-select-wrap">
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <CaretDown size={16} aria-hidden="true" />
            </span>
          </label>
        ) : (
          <div
            className="filter-tabs"
            role="group"
            aria-label="Filter projects"
          >
            {categories.map((c) => (
              <button
                aria-pressed={category === c}
                className={c === category ? "active" : ""}
                key={c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <label className="search-box">
          <Search size={16} />
          <span className="sr-only">
            {collectionLabel ? `Search ${collectionLabel}` : "Search projects"}
          </span>
          <input
            disabled={!ready}
            placeholder={
              collectionLabel ? `Search ${collectionLabel}` : "Find a project"
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {!compact && (
        <div className="gallery-summary">
          <label>
            Sort projects
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="curated">Curated order</option>
              <option value="az">Name A–Z</option>
              <option value="checked">Recently checked</option>
            </select>
          </label>
          {shareable && (
            <button
              className="button secondary"
              onClick={async () => {
                const url = new URL(location.pathname, location.origin);
                if (search) url.searchParams.set("q", search.slice(0, 120));
                if (category !== "All work")
                  url.searchParams.set("category", category);
                if (sort !== "curated") url.searchParams.set("sort", sort);
                if (view !== "grid") url.searchParams.set("view", view);
                try {
                  await navigator.clipboard.writeText(url.toString());
                  setShareStatus(
                    "Filtered project link copied. Saved-only choices stay in this browser.",
                  );
                } catch {
                  setShareStatus(`Copy this link: ${url.toString()}`);
                }
              }}
            >
              Share this view
            </button>
          )}
          {(search ||
            category !== "All work" ||
            savedOnly ||
            sort !== "curated") && (
            <button
              className="button secondary"
              onClick={() => {
                setSearch("");
                setCategory("All work");
                setSavedOnly(false);
                setSort("curated");
                setShareStatus("");
              }}
            >
              Reset filters
            </button>
          )}
          {!preview && (
            <a className="button secondary" href="/compare">
              Compare projects
            </a>
          )}
          {!preview && (
            <a className="button secondary" href="/saved">
              Open saved collection
            </a>
          )}
          {!preview && (
            <button
              className="button secondary"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly(!savedOnly)}
            >
              {savedOnly ? "Showing saved projects" : "Saved projects"}
            </button>
          )}
          <span role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}
            {category !== "All work"
              ? ` / ${category}`
              : " / selected explorations"}
          </span>
          <div className="view-toggle" role="group" aria-label="Project layout">
            <button
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <Grid2X2 size={16} />
            </button>
            <button
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <List size={17} />
            </button>
          </div>
        </div>
      )}
      {shareStatus && (
        <p role="status" className="caption-2 gallery-share-status">
          {shareStatus}
        </p>
      )}
      <div className="project-grid project-gallery-refined" data-view={view}>
        {(expanded ? filtered : filtered.slice(0, initialLimit)).map((p, i) => (
          <Reveal
            className="project-reveal"
            key={p.id}
            delay={Math.min((i % 6) * 0.055, 0.25)}
          >
            <article className="project-entry">
              <Link
                href={
                  preview
                    ? `/admin/preview/projects/${p.id}`
                    : `/projects/${p.slug}`
                }
                key={p.id}
                className="project-card"
                onPointerMove={(e) => {
                  if (
                    e.pointerType !== "mouse" ||
                    e.currentTarget.closest('[data-motion="off"]') ||
                    !e.currentTarget.closest('[data-hover-effect="Tilt"]') ||
                    matchMedia("(prefers-reduced-motion: reduce)").matches
                  )
                    return;
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--tilt",
                    `${((e.clientX - r.left - r.width / 2) / r.width) * 3}deg`,
                  );
                }}
                onPointerLeave={(e) =>
                  e.currentTarget.style.setProperty("--tilt", "0deg")
                }
              >
                <div className="project-window-bar" aria-hidden="true">
                  <span>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{p.slug.replaceAll("-", " ")} / preview</span>
                  <ArrowUpRight size={13} />
                </div>
                <div className={`project-art art-${i % 3}`}>
                  {projectImage(p) ? (
                    <Image
                      src={projectImage(p)}
                      style={
                        preview
                          ? undefined
                          : { viewTransitionName: `project-${p.id}` }
                      }
                      alt={`${p.title} — website screenshot`}
                      fill
                      sizes="(max-width: 760px) 92vw, (max-width: 1440px) 45vw, 620px"
                      unoptimized={
                        projectImage(p).startsWith("/api/") ||
                        projectImage(p).startsWith("https://")
                      }
                    />
                  ) : (
                    <div className="abstract-art" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <b>{String(i + 1).padStart(2, "0")}</b>
                    </div>
                  )}
                  <span className="project-index">
                    PROJECT / {String(i + 1).padStart(2, "0")}
                  </span>
                  {p.featured && <span className="featured-tag">Featured</span>}
                  <span className="project-open caption-3">
                    View project
                    <ArrowUpRight size={20} />
                  </span>
                </div>
                <div className="project-copy">
                  <div className="project-meta">
                    <span className="caption-3">
                      {text(p.data, "category") || "Project"}
                    </span>
                    <span>
                      {text(p.data, "liveUrl")
                        ? text(p.data, "projectStatus") || "PUBLIC PREVIEW"
                        : text(p.data, "projectStatus")}
                    </span>
                  </div>
                  <h3 className="heading-4">{p.title}</h3>
                  <p className="body-3">{text(p.data, "description")}</p>
                  <div className="tags">
                    {list(p.data, "technologies")
                      .slice(0, 5)
                      .map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                  </div>
                </div>
              </Link>
              <div className="project-entry-actions">
                {!preview && <SaveProject slug={p.slug} title={p.title} />}
                <Link
                  href={
                    preview
                      ? `/admin/preview/projects/${p.id}`
                      : `/projects/${p.slug}`
                  }
                >
                  Explore case study <ArrowUpRight size={15} />
                </Link>
                {text(p.data, "liveUrl") && (
                  <a
                    href={text(p.data, "liveUrl")}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Live website: ${p.title} (opens in a new tab)`}
                  >
                    Live website <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      {compact && !collectionLabel && (
        <p className="sr-only" role="status">
          {filtered.length} projects
        </p>
      )}
      {!expanded && filtered.length > initialLimit && (
        <div className="project-load-more">
          <button
            className="button secondary"
            onClick={() => setExpanded(true)}
          >
            Show all {filtered.length} projects
            <ArrowUpRight size={16} />
          </button>
        </div>
      )}
      {!filtered.length && (
        <p className="empty-state">
          {projects.length
            ? "No projects match this search."
            : "Projects will appear here when published."}
          {projects.length > 0 && (
            <button
              className="clear-project-filters"
              onClick={() => {
                setSearch("");
                setCategory("All work");
                setSavedOnly(false);
              }}
            >
              Clear filters
            </button>
          )}
        </p>
      )}
    </div>
  );
}
