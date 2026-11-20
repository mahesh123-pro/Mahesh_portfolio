import { type EntryData, list, text } from "@/lib/entry-data";
import styles from "./project-engineering.module.scss";
/** Layers are explicitly authored in the CMS; no architecture is inferred from a screenshot. */
export function ProjectEngineering({ data }: { data: EntryData }) {
  const layers = list(data, "architectureLayers")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter((parts) => parts.length === 3 && parts.every(Boolean));
  const decisions = list(data, "technicalDecisions")
    .map((line) => {
      const [title, ...reason] = line.split("|");
      return { title: title.trim(), reason: reason.join("|").trim() };
    })
    .filter((d) => d.title && d.reason);
  if (!layers.length && !decisions.length && !text(data, "documentationUrl"))
    return null;
  return (
    <section className={styles.section} id="case-engineering">
      <span className="eyebrow">ENGINEERING / A CLOSER LOOK</span>
      <h2>How the parts fit together.</h2>
      {layers.length > 0 && (
        <ol
          className={styles.layers}
          aria-label="Documented architecture layers"
        >
          {layers.map(([name, responsibility, technology], i) => (
            <li key={name}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{name}</h3>
              <p>{responsibility}</p>
              <small>{technology}</small>
            </li>
          ))}
        </ol>
      )}
      {decisions.length > 0 && (
        <div className={styles.decisions}>
          {decisions.map((d) => (
            <details key={d.title}>
              <summary>{d.title}</summary>
              <p>{d.reason}</p>
            </details>
          ))}
        </div>
      )}
      {text(data, "documentationUrl") && (
        <a
          className="text-button"
          href={text(data, "documentationUrl")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the technical documentation ↗
        </a>
      )}
    </section>
  );
}
