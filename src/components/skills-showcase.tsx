import { type Entry, text } from "@/lib/entry-data";
import { skillEvidence } from "@/lib/skill-evidence";
import { SkillExplorer } from "./skill-explorer";

/** Reuse the portfolio's animated toolkit with the page's CMS content. */
export function SkillsShowcase({ entries }: { entries: Entry[] }) {
  const skills = entries.filter((entry) => entry.kind === "skill");
  const projects = entries.filter((entry) => entry.kind === "project");
  const groups = entries
    .filter((entry) => entry.kind === "skillCategory")
    .map((category) => ({
      id: category.id,
      slug: category.slug,
      title: category.title,
      description: text(category.data, "description"),
      url: text(category.data, "url"),
      skills: skills
        .filter((skill) => text(skill.data, "category") === category.slug)
        .map((skill) => ({
          id: skill.id,
          title: skill.title,
          description: text(skill.data, "description"),
          projects: skillEvidence(skill.title, projects),
        })),
    }));
  return <SkillExplorer groups={groups} compact showAll />;
}
