import type { ReactNode } from "react";
import { PublicFrame } from "./public-frame";
import type { Entry } from "@/lib/entry-data";
import styles from "./explore-page.module.scss";

export { styles as exploreStyles };
export function ExplorePage({
  entries,
  resume,
  path,
  title,
  description,
  children,
}: {
  entries: Entry[];
  resume: boolean;
  path: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <header className={styles.intro}>
          <span className="eyebrow">A CLOSER LOOK / THE PORTFOLIO</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        <nav className={styles.tabs} aria-label="Explore the portfolio">
          {[
            ["/projects", "Project archive"],
            ["/client-work", "Client work"],
            ["/personal-projects", "Personal projects"],
            ["/architecture", "Architecture"],
            ["/writing", "Writing archive"],
            ["/process", "Working process"],
            ["/stack", "Technology stack"],
            ["/learning", "Learning"],
            ["/faq", "FAQ"],
            ["/connect", "Connect"],
            ["/colophon", "Behind the website"],
            ["/services", "Services"],
            ["/library", "Library"],
            ["/explore", "All pages"],
            ["/accessibility", "Accessibility"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        {children}
        <aside className={styles.next}>
          <div>
            <span className="eyebrow">KEEP THE CONVERSATION GOING</span>
            <h2>Have something in mind?</h2>
          </div>
          <a className="button" href="/start-project">
            Start a conversation ↗
          </a>
        </aside>
      </main>
    </PublicFrame>
  );
}
