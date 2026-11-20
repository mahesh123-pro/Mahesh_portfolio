import { publicContent } from "@/lib/content";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Behind the website",
  description:
    "The design principles, technology and publishing approach behind Bakki Mahesh’s portfolio.",
  alternates: { canonical: "/colophon" },
};
const sections = [
  [
    "01 / DESIGN",
    "A clear home for the work.",
    "Editorial typography, quiet surfaces and a restrained accent palette keep the focus on project imagery and useful detail. Inter handles everyday reading; Space Grotesk gives headings their character.",
  ],
  [
    "02 / ENGINEERING",
    "Built with familiar foundations.",
    "Next.js, React and TypeScript provide the application structure. Sass modules and shared CSS tokens connect the layouts. Prisma and MongoDB support published content and the private admin workflow. The site is deployed on Vercel.",
  ],
  [
    "03 / PUBLISHING",
    "A portfolio that can evolve.",
    "Projects, articles, profile information and footer content are managed through the admin CMS. Project screenshots come from real public interfaces. Each case study records its documented scope, including prototype or preview limitations.",
  ],
  [
    "04 / INTERACTION",
    "Motion with a purpose.",
    "Native scrolling, lightweight reveals and small hover responses connect the experience. Motion settings and reduced-motion preferences help visitors choose a quieter presentation. Both light and dark themes are available.",
  ],
  [
    "05 / ACCESS",
    "Useful in more than one way.",
    "Semantic page structure, visible keyboard focus, responsive layouts and descriptive image text guide the implementation. Reading preferences let visitors adjust article text and spacing. Accessibility is an ongoing practice; feedback is welcome.",
  ],
  [
    "06 / PRIVACY",
    "Personal choices stay local.",
    "Saved projects, theme choices and reading preferences live in the visitor’s browser. Website messages are stored privately for the administrator. The privacy page explains optional aggregate activity counts and available choices.",
  ],
];
export default async function Page() {
  const { entries, resume } = await publicContent();
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/colophon"
      title="The thinking behind the pixels."
      description="A small look at the choices that shape this portfolio: its visual language, engineering foundations and approach to publishing."
    >
      <section className={styles.grid} aria-label="How this website is built">
        {sections.map(([label, title, body]) => (
          <article className={styles.card} key={label}>
            <span className="eyebrow">{label}</span>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
      <section className={styles.section}>
        <h2>Explore the details.</h2>
        <div className={styles.tabs}>
          <a href="/architecture">Project architecture ↗</a>
          <a href="/activity">Portfolio activity ↗</a>
          <a href="/privacy">Privacy and preferences ↗</a>
          <a href="/feedback">Share feedback ↗</a>
        </div>
      </section>
    </ExplorePage>
  );
}
