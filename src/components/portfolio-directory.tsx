import { ArrowDownRight } from "@/components/icons";
import { Reveal } from "./motion-system";
import { type Entry, text } from "@/lib/entry-data";
const labels: Record<string, string> = {
  projects: "Selected work",
  about: "The person",
  skills: "The toolkit",
  "side-hustles": "Side hustles",
  experience: "Experience",
  education: "Education",
  credentials: "Credentials",
  now: "Current focus",
  writing: "Writing",
  socials: "Around the web",
  resume: "Résumé",
  approach: "How I build",
  contact: "Say hello",
};
export function PortfolioDirectory({
  entries,
  sections,
}: {
  entries: Entry[];
  sections: string[];
}) {
  const home = entries.find((e) => e.kind === "homepage")?.data;
  const selected = sections.filter((s) => labels[s]);
  return (
    <section
      className="shell portfolio-directory"
      aria-labelledby="portfolio-directory-title"
    >
      <Reveal>
        <div className="directory-heading">
          <span className="eyebrow">
            A FEW DIFFERENT SIDES. ONE CURIOUS MIND.
          </span>
          <h2 id="portfolio-directory-title">
            {text(home, "directoryHeading") || "Find your way in."}
          </h2>
          <p>
            {text(home, "directoryDescription") ||
              "The work, the craft, and everything that connects them."}
          </p>
        </div>
        <nav className="directory-links" aria-label="Portfolio chapters">
          {selected.map((section, i) => (
            <a href={`#${section}`} key={section}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <strong>{labels[section]}</strong>
              <ArrowDownRight size={16} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </Reveal>
    </section>
  );
}
