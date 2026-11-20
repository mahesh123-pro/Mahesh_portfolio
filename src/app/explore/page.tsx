import { publicContent } from "@/lib/content";
import { siteNavigation } from "@/lib/site-navigation";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";
export const metadata = {
  title: "Explore the portfolio",
  description:
    "Find portfolio pages, project collections, engineering resources and ways to connect in one directory.",
  alternates: { canonical: "/explore" },
};
export default async function Page() {
  const { entries, resume } = await publicContent();
  const links = siteNavigation(entries).filter(
    (link) => link.href !== "/explore",
  );
  const groups = [
    {
      title: "The work",
      description: "Browse projects and look closer at their implementation.",
      match: /projects|client-work|architecture|compare|saved|stack/,
    },
    {
      title: "Read & learn",
      description:
        "Engineering notes, learning foundations and the website itself.",
      match: /writing|library|learning|activity|colophon|accessibility/,
    },
    {
      title: "Connect & discover",
      description:
        "Background, collaboration and the right way to get in touch.",
      match: /./,
    },
  ];
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/explore"
      title="Find your own way through."
      description="A directory for the whole portfolio. Start with the work, follow an engineering idea or find a way to connect."
    >
      <div className={styles.grid}>
        {groups.map((group, i) => {
          const items = links.filter(
            (link) => groups.findIndex((candidate) => candidate.match.test(link.href)) === i,
          );
          return (
            <section className={styles.card} key={group.title}>
              <span className="eyebrow">DIRECTORY / 0{i + 1}</span>
              <h2>{group.title}</h2>
              <p>{group.description}</p>
              <ul>
                {items.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>
                      {link.title}
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <section className={styles.card}>
          <span className="eyebrow">FIND SOMETHING SPECIFIC</span>
          <h2>A quicker route.</h2>
          <p>
            Use the search button in the navigation, or press Control K on
            Windows and Command K on Mac, to find published content.
          </p>
          <p>
            Project galleries also support searching by project name or
            technology.
          </p>
          <a className="button secondary" href="/projects">
            Browse projects ↗
          </a>
          <p>
            <a href="/privacy">Privacy & preferences</a>
          </p>
        </section>
      </div>
    </ExplorePage>
  );
}
