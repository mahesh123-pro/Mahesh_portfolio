import { publicContent } from "@/lib/content";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";
export const metadata = {
  title: "Accessibility & reading options",
  description:
    "Find keyboard shortcuts, theme and reading options, reduced-motion information and ways to report an accessibility issue.",
  alternates: { canonical: "/accessibility" },
};
const options = [
  [
    "01 / NAVIGATION",
    "Find your way by keyboard.",
    "Use Tab and Shift Tab to move between links and controls. A skip-to-content link appears when focused. Enter activates links; native buttons also respond to Space. Escape closes the navigation and search overlays.",
  ],
  [
    "02 / APPEARANCE",
    "Choose light or dark.",
    "The theme button in the navigation switches the website appearance. Your choice is saved in this browser. Before you choose, the website follows your system’s color preference.",
  ],
  [
    "03 / READING",
    "Make articles comfortable.",
    "Open Reading preferences on an article to choose larger text or relaxed line spacing. You can reset those preferences at any time. Your choices stay in this browser.",
  ],
  [
    "04 / MOTION",
    "Prefer a quieter experience?",
    "The website respects the reduced-motion preference in your device or browser settings. This reduces reveal effects and transitions. The first-visit introduction can also be skipped using its Skip control or Escape.",
  ],
  [
    "05 / FINDING CONTENT",
    "Search or browse.",
    "The search button and Control K / Command K open portfolio search. The Explore directory provides an alternative list of pages. Project filters help narrow the work by category or technology.",
  ],
  [
    "06 / FEEDBACK",
    "Help improve access.",
    "If a page or control gets in your way, share the page URL, what you were trying to do, and your browser or assistive technology if useful. Avoid sharing sensitive personal information.",
  ],
];
export default async function Page() {
  const { entries, resume } = await publicContent();
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/accessibility"
      title="A little more control. A clearer experience."
      description="Practical ways to navigate, read and adjust this portfolio. Accessibility is ongoing work, and reports of barriers are welcome."
    >
      <div className={styles.grid}>
        {options.map(([label, title, description]) => (
          <article className={styles.card} key={label}>
            <span className="eyebrow">{label}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <section className={styles.section}>
        <h2>Something getting in the way?</h2>
        <div className={styles.tabs}>
          <a href="/feedback">Report an accessibility issue ↗</a>
          <a href="/pages/contact">Contact directly ↗</a>
          <a href="/explore">Explore all pages ↗</a>
        </div>
        <p>
          These options describe the current implementation, rather than a claim
          of complete accessibility conformance.
        </p>
      </section>
    </ExplorePage>
  );
}
