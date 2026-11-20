import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Frequently asked questions",
  description:
    "Find project examples, résumé information and ways to connect with Bakki Mahesh.",
  alternates: { canonical: "/faq" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const availability =
    text(profile, "availabilityStatus") || text(profile, "availability");
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/faq"
      title="A few useful answers."
      description="Looking for a project example, a résumé, or a way to connect? Start here."
    >
      <div className={styles.faq}>
        <details open>
          <summary>What kind of work is in this portfolio?</summary>
          <p>
            {text(profile, "role") ||
              "Web development and cloud engineering learning"}
            . Explore the <a href="/overview">professional overview</a> for a
            concise introduction, or the <a href="/stack">technology stack</a>{" "}
            for project examples grouped by tool.
          </p>
        </details>
        <details>
          <summary>How can I discuss a project or opportunity?</summary>
          <p>
            Use the <a href="/start-project">project enquiry form</a> to share
            what you have in mind, your goals, and any useful context. You can
            also explore the <a href="/meet">meeting options</a>.
          </p>
        </details>
        <details>
          <summary>Where can I find the résumé?</summary>
          <p>
            {resume ? (
              <a href="/api/resume">Download the published résumé</a>
            ) : (
              <a href="/overview">Read the professional overview</a>
            )}
            . For further background, visit the{" "}
            <a href="/learning">education and learning page</a>.
          </p>
        </details>
        <details>
          <summary>Is there a current availability update?</summary>
          <p>
            {availability ||
              "Please get in touch to ask about current availability."}{" "}
            Use the <a href="/start-project">enquiry form</a> to discuss the
            timing and scope of an opportunity.
          </p>
        </details>
        <details>
          <summary>Can I compare or save projects?</summary>
          <p>
            Use <a href="/compare">project comparison</a> to explore work side
            by side, and <a href="/saved">saved projects</a> to return to your
            selection.
          </p>
        </details>
        <details>
          <summary>Where can I share feedback?</summary>
          <p>
            The <a href="/feedback">feedback page</a> welcomes observations
            about the portfolio, its content, or your experience using the site.
          </p>
        </details>
      </div>
    </ExplorePage>
  );
}
