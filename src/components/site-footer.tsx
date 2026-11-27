import {
  EnvelopeSimple,
  MapPin,
  ArrowUp,
  GithubLogo,
  LinkedinLogo,
} from "@phosphor-icons/react/ssr";
import { type Entry, text, list } from "@/lib/entry-data";
import { Reveal } from "./motion-system";
import styles from "./site-footer.module.scss";
export function SiteFooter({
  entries,
  resume = false,
}: {
  entries: Entry[];
  resume?: boolean;
}) {
  const data = (kind: string) =>
    entries.find((entry) => entry.kind === kind)?.data;
  const footer = data("footer"),
    profile = data("profile"),
    settings = data("settings"),
    contact = data("contact");
  if (footer?.visibility === "Hide") return null;
  const name = text(profile, "name") || "Bakki Mahesh";
  const email = text(contact, "email");
  const value = (key: string, fallback: string) =>
    footer ? text(footer, key) : fallback;
  const links =
    footer?.navigationMode === "Hidden"
      ? []
      : footer?.navigationMode === "Custom links"
        ? list(footer, "links")
            .map((line) => {
              const [title, href] = line.split("|").map((part) => part.trim());
              return { title, href };
            })
            .filter((link) => link.title && link.href)
        : [
            { title: "Work", href: "/projects" },
            { title: "About", href: "/pages/about" },
            { title: "Skills", href: "/stack" },
            { title: "Writing", href: "/writing" },
            { title: "Explore", href: "/explore" },
          ];
  const socials = entries.filter(
    (entry) => entry.kind === "social" && text(entry.data, "url"),
  );
  const heading = value("heading", "A good idea starts");
  const accent = value("headingAccent", "with a conversation.");
  return (
    <Reveal
      effect={text(footer, "revealEffect")}
      speed={text(footer, "animationSpeed")}
    >
      <footer className={`shell site-footer ${styles.footer}`}>
        <div className={styles.invitation}>
          <div className={styles.message}>
            <span className="caption-3">Have something in mind?</span>
            <h2 className="heading-2">
              {heading}
              <br />
              <span>{accent}</span>
            </h2>
            {email && (
              <a className={`title-3 ${styles.email}`} href={`mailto:${email}`}>
                <EnvelopeSimple size={20} />
                <span>{email}</span>
              </a>
            )}
          </div>
          <div className={styles.invitationAction}>
            <span className={styles.motif} aria-hidden="true">
              ✳
            </span>
            <a className="button button-md" href="/pages/contact">
              Let’s talk
            </a>
            {text(profile, "location") && (
              <span className={`caption-2 ${styles.location}`}>
                <MapPin size={16} />
                {text(profile, "location")}
              </span>
            )}
          </div>
        </div>
        <div className={styles.details}>
          <div className={styles.identity}>
            <a
              className={`title-2 ${styles.brand}`}
              href="/"
              aria-label={`${name}, home`}
            >
              <span className={styles.monogram}>
                {name
                  .split(/\s+/)
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")}
                <b>.</b>
              </span>
              {name}
            </a>
            <p className="body-6">
              {value("description", text(settings, "footer")) ||
                "Thoughtful interfaces. Purposeful engineering."}
            </p>
          </div>
          {links.length > 0 && (
            <nav className={styles.directory} aria-label="Footer navigation">
              {links.map((link) => (
                <a
                  className="title-4"
                  key={link.href}
                  href={link.href.startsWith("#") ? `/${link.href}` : link.href}
                >
                  {link.title}
                </a>
              ))}
              {resume && footer?.resumeVisibility !== "Hide" && (
                <a className="title-4" href="/api/resume">
                  {value("resumeLabel", "Résumé") || "Résumé"}
                </a>
              )}
            </nav>
          )}
          {footer?.socialVisibility !== "Hide" && socials.length > 0 && (
            <div className={styles.socials}>
              {socials.map((entry) => (
                <a
                  className="caption-1"
                  key={entry.id}
                  href={text(entry.data, "url")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {entry.slug === "github" ? (
                    <GithubLogo size={18} />
                  ) : entry.slug === "linkedin" ? (
                    <LinkedinLogo size={18} />
                  ) : null}
                  {entry.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <div className={styles.bottom}>
          <span className="caption-2">
            © {new Date().getFullYear()}{" "}
            {value("copyright", text(settings, "copyright") || name)}
          </span>
          <div>
            <a className="caption-2" href="/privacy">
              Privacy & preferences
            </a>
            <a className="caption-2" href="/terms">
              Terms
            </a>
          </div>
          {footer?.backToTopVisibility !== "Hide" && (
            <a className="caption-1" href="#main-content">
              {value("backToTopLabel", "Back to top") || "Back to top"}
              <ArrowUp size={16} />
            </a>
          )}
        </div>
      </footer>
    </Reveal>
  );
}
