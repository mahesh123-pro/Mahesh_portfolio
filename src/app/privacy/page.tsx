import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import { siteUrl } from "@/lib/http";
import { PublicFrame } from "@/components/public-frame";
import { PrivacyChoice } from "@/components/privacy-choice";
import styles from "@/components/connections.module.scss";
export const metadata = {
  title: "Privacy and messages",
  description:
    "How this portfolio handles private contact messages, feedback, project enquiries, meeting requests and anonymous aggregate analytics.",
  alternates: { canonical: `${siteUrl()}/privacy` },
};
export default async function Page() {
  const { entries, resume } = await publicContent(),
    email = text(entries.find((e) => e.kind === "contact")?.data, "email");
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <article className={styles.privacy}>
          <span className="eyebrow">PRIVACY / A CLEAR PICTURE</span>
          <h1>Your message stays private.</h1>
          <p>
            This page explains how the portfolio handles messages and site
            activity.
          </p>
          <h2>Contact, feedback and requests</h2>
          <p>
            Information you submit is stored in the portfolio’s MongoDB database
            and can be read by its administrator. Contact, project and meeting
            forms need a name and email so I can respond. Feedback can be
            anonymous. Please avoid passwords, payment details and other
            sensitive information.
          </p>
          <p>
            Messages are kept until the administrator deletes them. You can
            request access, correction or deletion using{" "}
            {email ? (
              <a href={`mailto:${email}`}>{email}</a>
            ) : (
              "the contact page"
            )}
            . Internal notes, status and follow-up dates are private.
          </p>
          <h2>Email and scheduling</h2>
          <p>
            When notification delivery is configured, the email provider
            processes a copy of submitted information to notify the portfolio
            owner. A meeting-request form does not reserve a calendar slot. If
            you follow an external booking link, that service handles its own
            scheduling information and privacy choices.
          </p>
          <h2>Anonymous site counts</h2>
          <p>
            When enabled, the site counts public page loads and selected
            actions, such as opening a project or contact page. It stores only
            the day, public path, event type and count, for up to 90 days.
            Counts are not unique visitor totals.
          </p>
          <p>
            Analytics does not store names, emails, message contents, full URLs,
            query strings, IP addresses, user agents or persistent visitor
            identifiers. It uses no analytics cookies. Browser Do Not Track and
            Global Privacy Control signals are respected. Security rate limiting
            is separate from these counts.
          </p>
          <PrivacyChoice />
          <h2>Browser preferences and administration</h2>
          <p>
            Your browser can store theme, introduction and analytics preference
            settings and article text-size and spacing preferences, along with
            project slugs you choose to save. Saved projects stay in this
            browser and can be removed with the Unsave button; they are not
            synced to an account. Portfolio search runs locally over published
            titles and summaries. Administrator login uses authentication
            cookies; private admin activity is not included in public analytics.
          </p>
          <h2>Sharing and RSS</h2>
          <p>
            Shared comparison links contain only selected public project slugs.
            Anyone with the link can view that selection; sharing does not
            publish browser bookmarks or contact details. RSS readers fetch
            public article excerpts without subscribing your email address.
          </p>
          <h2>Spam prevention</h2>
          <p>
            Forms use validation, a honeypot and rate limiting. If Cloudflare
            Turnstile is configured, its service processes the spam check
            according to its own policies.
          </p>
          <a href="/pages/contact" className="button secondary">
            Contact me about privacy
          </a>
        </article>
      </main>
    </PublicFrame>
  );
}
