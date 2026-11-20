import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Connect with Bakki Mahesh",
  description:
    "Choose a way to discuss a project, share feedback, request a meeting or connect with Bakki Mahesh.",
  alternates: { canonical: "/connect" },
};
const options = [
  [
    "01 / BUILD TOGETHER",
    "Have a project in mind?",
    "Share the goal, audience and scope. Include a timeline or budget if you have one.",
    "/start-project",
    "Discuss a project",
  ],
  [
    "02 / OPPORTUNITIES",
    "Start a conversation.",
    "Get in touch about an opportunity, a collaboration or a question about the work.",
    "/pages/contact",
    "Send a message",
  ],
  [
    "03 / YOUR PERSPECTIVE",
    "Help make this better.",
    "Share an idea, report something confusing or leave feedback about the portfolio. Anonymous feedback is welcome.",
    "/feedback",
    "Give feedback",
  ],
  [
    "04 / MAKE SOME TIME",
    "Prefer a conversation?",
    "Suggest a time and your time zone. A meeting request is confirmed personally before a meeting is arranged.",
    "/meet",
    "Request a meeting",
  ],
];
export default async function Page() {
  const { entries, resume } = await publicContent();
  const email = text(entries.find((e) => e.kind === "contact")?.data, "email");
  const socials = entries.filter(
    (e) => e.kind === "social" && text(e.data, "url"),
  );
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/connect"
      title="A good conversation starts here."
      description="An idea, a question, an opportunity. Choose the route that fits what you have in mind."
    >
      <section className={styles.grid} aria-label="Ways to connect">
        {options.map(([label, title, description, href, action]) => (
          <article className={styles.card} key={href}>
            <span className="eyebrow">{label}</span>
            <h2>{title}</h2>
            <p>{description}</p>
            <a className="button secondary" href={href}>
              {action} ↗
            </a>
          </article>
        ))}
      </section>
      <section className={styles.section}>
        <h2>Keep in touch.</h2>
        <div className={styles.grid}>
          <article className={styles.card}>
            <h3>Direct and personal.</h3>
            {email && (
              <p>
                <a href={`mailto:${email}`}>{email}</a>
              </p>
            )}
            <p>
              Messages sent through the website go to a private admin inbox.{" "}
              <a href="/privacy">Read how messages are handled.</a>
            </p>
            {resume && (
              <a className="button secondary" href="/api/resume">
                Download résumé ↗
              </a>
            )}
          </article>
          <article className={styles.card}>
            <h3>Find me elsewhere.</h3>
            <ul>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={text(social.data, "url")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.title}
                    <span aria-hidden="true">↗</span>
                    <span className="sr-only">opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ul>
            <p>
              <a href="/feed.xml">Follow engineering notes through RSS ↗</a>
            </p>
          </article>
        </div>
      </section>
    </ExplorePage>
  );
}
