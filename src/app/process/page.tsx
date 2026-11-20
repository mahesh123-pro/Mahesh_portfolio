import { publicContent } from "@/lib/content";
import { text, list } from "@/lib/entry-data";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Working process",
  description:
    "Explore the approach to building and a practical guide to starting a project conversation.",
  alternates: { canonical: "/process" },
};

const startingPoints = [
  {
    title: "Understand the goal",
    description:
      "Start with the people who will use the product, the problem it should solve, and what a useful outcome would look like.",
  },
  {
    title: "Define a first version",
    description:
      "Identify the essential journeys, practical constraints, and the smallest useful scope. Bring references or existing work into the conversation.",
  },
  {
    title: "Build and review",
    description:
      "Use working examples to discuss interface choices and implementation details. Collect feedback around the original goals.",
  },
  {
    title: "Prepare the handoff",
    description:
      "Discuss deployment, documentation, ownership, and future improvements before deciding what comes next.",
  },
];

export default async function Page() {
  const { entries, resume } = await publicContent();
  const home = entries.find((e) => e.kind === "homepage")?.data;
  const publishedSteps = list(home, "approachSteps")
    .map((line) => {
      const [title, ...description] = line
        .split("|")
        .map((part) => part.trim());
      return { title, description: description.join(" | ") };
    })
    .filter((step) => step.title && step.description);
  const steps = publishedSteps.length ? publishedSteps : startingPoints;
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/process"
      title={
        text(home, "approachHeading") || "From an idea to a first version."
      }
      description={
        text(home, "approachDescription") ||
        "A starting point for discussing a collaboration: clarify the goal, agree on a useful scope, and make the next steps concrete."
      }
    >
      <div className={styles.grid}>
        {steps.map((step, index) => (
          <article key={index} className={styles.card}>
            <span className="eyebrow">
              {publishedSteps.length ? "HOW I BUILD" : "COLLABORATION GUIDE"} /{" "}
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2>{step.title}</h2>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
      <section className={styles.section}>
        <h2>Useful things to bring</h2>
        <div className={styles.grid}>
          <article className={styles.card}>
            <h3>The context</h3>
            <p>
              Who is the project for? What should it help them do? Share the
              main problem, any existing product, and examples that help explain
              the idea.
            </p>
          </article>
          <article className={styles.card}>
            <h3>The constraints</h3>
            <p>
              Include your preferred timeline, an indicative budget if you have
              one, and any technical requirements. Open questions are welcome
              too.
            </p>
          </article>
        </div>
      </section>
    </ExplorePage>
  );
}
