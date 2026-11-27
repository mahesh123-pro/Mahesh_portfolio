import { headers } from "next/headers";
import { ArrowUpRight } from "@/components/icons";
import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import { PublicFrame } from "./public-frame";
import { VisitorForm } from "./visitor-form";
import { ConnectionOptions } from "./connection-options";
import styles from "./connections.module.scss";
const copy = {
  feedback: {
    eyebrow: "FEEDBACK / MAKE IT BETTER",
    title: "A fresh perspective helps.",
    description:
      "Spotted something that could work better? Share a suggestion, report an issue, or tell me what stood out.",
    heading: "Thoughtful feedback is welcome.",
    body: "You can leave feedback without a name or email. If you’d like a reply, include your email address. Feedback stays private unless you separately give permission to share it.",
  },
  project: {
    eyebrow: "PROJECT ENQUIRIES / FROM IDEA TO BRIEF",
    title: "What are we building?",
    description:
      "A useful starting point for a website, application, or technical collaboration. Tell me about the people, the problem, and the scope.",
    heading: "Start with the problem.",
    body: "A short brief is enough to begin. Include the intended audience, essential features, and any constraints. Budget and timeline preferences help scope a conversation; submitting this form does not create a contract.",
  },
  meeting: {
    eyebrow: "MEET / START A CONVERSATION",
    title: "Make time for a good idea.",
    description:
      "A project conversation, a collaboration, or an opportunity. Suggest a time and tell me what you’d like to discuss.",
    heading: "A request, then a confirmation.",
    body: "The time you suggest is not reserved automatically. Your request goes to my inbox, and I’ll use your email to confirm availability or propose another time. Please avoid sharing passwords or sensitive documents.",
  },
};
export async function ConnectionPage({ kind }: { kind: keyof typeof copy }) {
  const { entries, resume } = await publicContent(),
    content = copy[kind],
    settings = entries.find((e) => e.kind === "settings")?.data,
    profile = entries.find((e) => e.kind === "profile")?.data;
  const booking = text(settings, "bookingUrl"),
    bookingLink = booking.startsWith("https://") ? booking : "";
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className={`shell ${styles.page}`}>
        <span className="eyebrow">{content.eyebrow}</span>
        <h1>{content.title}</h1>
        <p className={styles.lead}>{content.description}</p>
        <div className={styles.layout}>
          <aside className={styles.details}>
            <h2>{content.heading}</h2>
            <p>{content.body}</p>
            {kind === "meeting" && text(settings, "bookingNote") && (
              <p className="pre-wrap">{text(settings, "bookingNote")}</p>
            )}
            {text(profile, "availabilityNote") && kind !== "feedback" && (
              <div className={styles.facts}>
                <h2>
                  {text(profile, "availabilityStatus") ||
                    text(profile, "availability")}
                </h2>
                <p>{text(profile, "availabilityNote")}</p>
              </div>
            )}
            <div className={styles.facts}>
              <p>
                Prefer a simple message?{" "}
                <a href="/pages/contact">Use the contact page</a>.
              </p>
              <p>
                <a href="/privacy">Privacy and message handling</a>
              </p>
            </div>
          </aside>
          <div>
            {kind === "meeting" && bookingLink ? (
              <div className={styles.success}>
                <h2>Choose a time on my booking page.</h2>
                <p>
                  Available slots and confirmation are handled by the scheduling
                  service.
                </p>
                <a
                  className="button"
                  href={bookingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open booking calendar
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            ) : (
              <VisitorForm
                kind={kind}
                siteKey={process.env.TURNSTILE_SITE_KEY}
                nonce={(await headers()).get("x-nonce") || undefined}
              />
            )}
          </div>
        </div>
        <ConnectionOptions />
      </main>
    </PublicFrame>
  );
}
