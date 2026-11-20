import { publicContent } from "@/lib/content";
import { text, list } from "@/lib/entry-data";
import { uniqueProjects } from "@/lib/project-presentation";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Services & collaboration",
  description:
    "Explore website, web application and product prototype project conversations with Bakki Mahesh, supported by published work examples.",
  alternates: { canonical: "/services" },
};
const areas = [
  {
    label: "01 / YOUR DIGITAL HOME",
    title: "Websites with a clear purpose.",
    description:
      "Discuss a business website, personal portfolio or product introduction that helps visitors understand the story and take the next step.",
    topics: [
      "Content structure and page journeys",
      "Responsive layouts and visual direction",
      "Project imagery and contact paths",
    ],
    pattern:
      /branding|business website|construction|renewable|machinery|studio/i,
  },
  {
    label: "02 / USEFUL SOFTWARE",
    title: "Interfaces around real workflows.",
    description:
      "Explore a web application built around the tasks people need to complete, with a practical first version and clear scope.",
    topics: [
      "Dashboards and workspace interfaces",
      "Forms, data views and account journeys",
      "API and content-management requirements",
    ],
    pattern: /crm|productivity|business software|career/i,
  },
  {
    label: "03 / TEST AN IDEA",
    title: "A first version worth exploring.",
    description:
      "Turn an early product idea into a prototype that makes the experience concrete and gives you something useful to review.",
    topics: [
      "User journeys and interface prototypes",
      "Demonstration data with clear limits",
      "Technical feasibility and next steps",
    ],
    pattern: /learning|community|workspace concept/i,
  },
];
export default async function Page() {
  const { entries, resume } = await publicContent();
  const projects = uniqueProjects(entries.filter((e) => e.kind === "project"));
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/services"
      title="Good ideas deserve a thoughtful build."
      description="A starting point for discussing a collaboration. Explore the kinds of projects represented in my work, then share what you want to build."
    >
      <div className={styles.grid}>
        {areas.map((area) => {
          const examples = projects
            .filter((p) =>
              area.pattern.test(
                `${p.title} ${text(p.data, "category")} ${list(p.data, "technologies").join(" ")}`,
              ),
            )
            .slice(0, 3);
          return (
            <article className={styles.card} key={area.title}>
              <span className="eyebrow">{area.label}</span>
              <h2>{area.title}</h2>
              <p>{area.description}</p>
              <h3>Things we can discuss</h3>
              <ul>
                {area.topics.map((topic) => (
                  <li key={topic}>
                    <p>{topic}</p>
                  </li>
                ))}
              </ul>
              {examples.length > 0 && (
                <>
                  <h3>Explore relevant work</h3>
                  <ul>
                    {examples.map((p) => (
                      <li key={p.id}>
                        <a href={`/projects/${p.slug}`}>
                          {p.title}
                          <span aria-hidden="true">↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </article>
          );
        })}
        <article className={styles.card}>
          <span className="eyebrow">04 / LET’S DEFINE IT</span>
          <h2>Start with the right questions.</h2>
          <p>
            What should the project help people do? What already exists? What
            matters most for the first release?
          </p>
          <p>
            Share your audience, references, preferred timeline and budget if
            available. Scope, availability, cost and delivery dates are agreed
            through a conversation.
          </p>
          <a className="button" href="/start-project">
            Share your project idea ↗
          </a>
          <p>
            <a href="/process">See the working process</a> or{" "}
            <a href="/meet">request a conversation</a>.
          </p>
        </article>
      </div>
    </ExplorePage>
  );
}
