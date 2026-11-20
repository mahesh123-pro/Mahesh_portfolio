import { ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { type Entry, text, list } from "@/lib/entry-data";
import { Reveal } from "./motion-system";
import { siteNavigation } from "@/lib/site-navigation";
import styles from "./site-footer.module.scss";
export function SiteFooter({
  entries,
  resume = false,
}: {
  entries: Entry[];
  resume?: boolean;
}) {
  const footer = entries.find((e) => e.kind === "footer")?.data;
  const settings = entries.find((e) => e.kind === "settings")?.data;
  const profile = entries.find((e) => e.kind === "profile")?.data;
  const contact = entries.find((e) => e.kind === "contact")?.data;
  if (footer?.visibility === "Hide") return null;
  const value = (key: string, fallback: string) =>
    footer ? text(footer, key) : fallback;
  const name = text(profile, "name") || "Your portfolio";
  const links =
    footer?.navigationMode === "Hidden"
      ? []
      : footer?.navigationMode === "Custom links"
        ? list(footer, "links").map((line) => {
            const [title, href] = line.split("|").map((s) => s.trim());
            return { title, href };
          })
        : siteNavigation(entries);
  const heading = value("heading", "Let’s make");
  const accent = value("headingAccent", "what’s next.");
  const email = text(contact, "email");
  const socials = entries.filter(
    (e) => e.kind === "social" && text(e.data, "url"),
  );
  return (
    <Reveal
      effect={text(footer, "revealEffect")}
      speed={text(footer, "animationSpeed")}
    >
      <footer
        className={`shell site-footer ${styles.footer}`}
        data-link-effect={text(footer, "linkEffect") || "Accent"}
      >
        <div className={styles.invitation}>
          <div className={styles.message}>
            <span className="eyebrow">
              A CONVERSATION CAN CHANGE WHAT’S NEXT
            </span>
            {(heading || accent) && (
              <h2 className={styles.headline}>
                {heading}
                {accent && (
                  <>
                    <br />
                    <em>{accent}</em>
                  </>
                )}
              </h2>
            )}
            {email && (
              <a className={styles.email} href={`mailto:${email}`}>
                <Mail size={18} aria-hidden="true" />
                <span>{email}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </div>
          <div className={styles.invitationAction}>
            <ArrowUpRight
              className={styles.motif}
              strokeWidth={0.7}
              aria-hidden="true"
            />
            <a
              className={styles.contact}
              href="/pages/contact"
              aria-label="Let’s talk — start a conversation"
            >
              <span>Let’s talk</span>
              <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </a>
            {text(profile, "location") && (
              <span className={styles.location}>
                <MapPin size={14} aria-hidden="true" />
                {text(profile, "location")}
              </span>
            )}
          </div>
        </div>
        <div className={styles.details}>
          <div className={styles.identity}>
            <a href="/" className={styles.brand} aria-label={`${name} — home`}>
              <span className={styles.monogram} aria-hidden="true">
                {name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span>{name}</span>
            </a>
            <p>{value("identity", `${name} / ${text(profile, "role")}`)}</p>
            <p className="muted pre-wrap">
              {value("description", text(settings, "footer"))}
            </p>
          </div>
          {links.length > 0 && (
            <nav className={styles.directory} aria-label="Footer navigation">
              <span className="eyebrow">EXPLORE / THE PORTFOLIO</span>
              <div className={styles.links}>
                {links.slice(0, 8).map((link, i) => (
                  <a
                    key={link.href + i}
                    href={
                      link.href.startsWith("#") ? `/${link.href}` : link.href
                    }
                  >
                    {link.title}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                ))}
              </div>
              {links.length > 8 && (
                <details className={styles.more}>
                  <summary>
                    More pages <span aria-hidden="true">+</span>
                  </summary>
                  <div className={styles.links}>
                    {links.slice(8).map((link, i) => (
                      <a
                        key={link.href + i}
                        href={
                          link.href.startsWith("#")
                            ? `/${link.href}`
                            : link.href
                        }
                      >
                        {link.title}
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </details>
              )}
              {resume && footer?.resumeVisibility !== "Hide" && (
                <a className={styles.resume} href="/api/resume">
                  {value("resumeLabel", "Resume")}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              )}
            </nav>
          )}
          {footer?.socialVisibility !== "Hide" && socials.length > 0 && (
            <div className={styles.connect}>
              <span className="eyebrow">ELSEWHERE / SAY HELLO</span>
              <div className={styles.socials}>
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={text(s.data, "url")}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {s.title}
                    <ArrowUpRight size={15} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className={styles.bottom}>
          <a href="/privacy">Privacy & preferences</a>
          <span>
            © {new Date().getFullYear()}{" "}
            {value("copyright", text(settings, "copyright") || name)}
          </span>
          <span>
            {value(
              "note",
              text(settings, "footerNote") ||
                "THOUGHTFULLY BUILT. ALWAYS EVOLVING.",
            )}
          </span>
          {footer?.backToTopVisibility !== "Hide" && (
            <a href="#main-content">
              {value("backToTopLabel", "Back to top")}
              <ArrowUp size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </footer>
    </Reveal>
  );
}
