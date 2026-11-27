"use client";
import { useId, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Search,
  Code2,
  Database,
  Sparkles,
  Smartphone,
  BrainCircuit,
  Cloud,
  Layers3,
} from "@/components/icons";
import { Reveal } from "./motion-system";
import {
  Atom,
  FileHtml,
  FileCss,
  GitBranch,
  Cube,
  TerminalWindow,
  CodeBlock,
  Globe,
  Wind,
} from "@phosphor-icons/react";
import styles from "./skill-explorer.module.scss";

export type SkillGroup = {
  id: string;
  slug: string;
  title: string;
  description: string;
  url: string;
  skills: {
    id: string;
    title: string;
    description: string;
    projects?: { title: string; href: string }[];
  }[];
};
const icons = {
  interface: Code2,
  systems: Database,
  creative: Sparkles,
  mobile: Smartphone,
  "python-nlp": BrainCircuit,
  "cloud-delivery": Cloud,
};
function technologyIcon(title: string) {
  const name = title.toLowerCase();
  if (name.includes("react")) return Atom;
  if (name.includes("html")) return FileHtml;
  if (name === "css" || name.includes("scss")) return FileCss;
  if (name.includes("tailwind")) return Wind;
  if (name.includes("git")) return GitBranch;
  if (name.includes("docker") || name.includes("three")) return Cube;
  if (name.includes("aws") || name.includes("cloud")) return Cloud;
  if (name.includes("mongo") || name.includes("firebase")) return Database;
  if (name.includes("flutter")) return Smartphone;
  if (name.includes("nginx")) return Globe;
  if (name.includes("python") || name.includes("node")) return TerminalWindow;
  return CodeBlock;
}

function ToolkitCard({ group, index }: { group: SkillGroup; index: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const detailId = useId();
  const skill = group.skills.find((s) => s.id === selected);
  const Icon = icons[group.slug as keyof typeof icons] || Code2;
  return (
    <Reveal className="toolkit-reveal" delay={Math.min(index * 0.06, 0.3)}>
      <article className="toolkit-card" data-skill-area={group.slug}>
        <span className="toolkit-card-orbit" aria-hidden="true" />
        <div className="toolkit-card-top">
          <span className="toolkit-symbol" aria-hidden="true">
            <Icon size={28} weight="duotone" />
          </span>
          <span className="toolkit-index">{group.skills.length} tools</span>
        </div>
        <h3 className="heading-5">{group.title}</h3>
        <p className="toolkit-description body-3">{group.description}</p>
        <ul className="toolkit-technologies">
          {group.skills.map((item) => {
            const TechnologyIcon = technologyIcon(item.title);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-expanded={skill?.id === item.id}
                  aria-controls={detailId}
                  onClick={() =>
                    setSelected(selected === item.id ? null : item.id)
                  }
                >
                  <span className="toolkit-technology-icon" aria-hidden="true">
                    <TechnologyIcon size={20} />
                  </span>
                  <span className="title-4">{item.title}</span>
                  <Plus
                    className="toolkit-expand-icon"
                    size={14}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
        <div id={detailId} className="toolkit-detail" aria-live="polite">
          <div className="toolkit-detail-content" key={selected || "hint"}>
            {skill ? (
              <>
                <strong>{skill.title}</strong>
                <p>{skill.description || "Part of my working toolkit."}</p>
                {skill.projects?.length ? (
                  <ul className="skill-evidence-links">
                    {skill.projects.map((project) => (
                      <li key={project.href}>
                        <a href={project.href}>
                          {project.title}
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <small className="muted">
                    Learning & exploration · no project evidence linked yet.
                  </small>
                )}
              </>
            ) : (
              <p>
                Select a technology to see how I use it and explore related
                work.
              </p>
            )}
          </div>
        </div>
        <div className="toolkit-card-bottom">
          <span>
            {group.skills.length}{" "}
            {group.skills.length === 1 ? "technology" : "technologies"}
          </span>
          {group.url && (
            <a href={group.url} rel="noopener noreferrer">
              See it in practice <ArrowUpRight size={15} aria-hidden="true" />
              <span className="sr-only">: {group.title}</span>
            </a>
          )}
        </div>
      </article>
    </Reveal>
  );
}

export function SkillExplorer({
  groups,
  compact = false,
  showAll = false,
}: {
  groups: SkillGroup[];
  compact?: boolean;
  showAll?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [category, setCategory] = useState("all");
  const inputId = useId();
  const populated = groups.filter((g) => g.skills.length);
  const visible = populated
    .filter((g) => category === "all" || g.slug === category)
    .map((g) => ({
      ...g,
      skills: g.skills.filter((s) =>
        `${g.title} ${s.title} ${s.description}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((g) => g.skills.length);
  const displayed =
    compact && !showAll && !expanded && category === "all" && !query
      ? visible.filter((g, i) => i < 3 || g.slug === "cloud-delivery")
      : visible;
  return (
    <div
      className={`${styles.explorer} toolkit-explorer${compact ? " toolkit-home" : ""}`}
    >
      <div className="toolkit-overview">
        <div className="toolkit-overview-title">
          <Layers3 size={21} aria-hidden="true" />
          <span>
            THE BUILDING BLOCKS<span>From a first idea to a live product.</span>
          </span>
        </div>
        <div className="toolkit-stat">
          <strong>
            {populated.reduce((sum, g) => sum + g.skills.length, 0)}
          </strong>
          <span>Technologies</span>
        </div>
        <div className="toolkit-stat">
          <strong>{populated.length.toString().padStart(2, "0")}</strong>
          <span>Disciplines</span>
        </div>
        {compact && (
          <a className="toolkit-explore-link" href="/pages/my-skills">
            Explore my skills <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="toolkit-controls">
        <div
          className="toolkit-categories"
          role="group"
          aria-label="Skill categories"
        >
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All skills <span>{populated.length}</span>
          </button>
          {populated.map((g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={category === g.slug}
              onClick={() => setCategory(g.slug)}
            >
              {g.title}
            </button>
          ))}
        </div>
        <label className="toolkit-search" htmlFor={inputId}>
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search skills</span>
          <input
            id={inputId}
            type="search"
            value={query}
            placeholder="Find a technology"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="toolkit-results">
        <p role="status">
          {visible.reduce((sum, g) => sum + g.skills.length, 0)} skills across{" "}
          {visible.length} {visible.length === 1 ? "area" : "areas"}
        </p>
        <span aria-hidden="true">
          EXPLORE THE STACK <ArrowRight size={14} />
        </span>
      </div>
      <div className="toolkit-grid">
        {displayed.map((g) => (
          <ToolkitCard
            key={g.id}
            group={g}
            index={populated.findIndex((p) => p.id === g.id)}
          />
        ))}
      </div>
      {displayed.length < visible.length && (
        <div className="project-load-more">
          <button
            type="button"
            className="button secondary"
            onClick={() => setExpanded(true)}
          >
            Explore all {populated.length} skill areas
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {!visible.length && (
        <div className="discovery-empty">
          <p>No skills match that search.</p>
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
