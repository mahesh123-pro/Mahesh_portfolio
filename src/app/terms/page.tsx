import { PublicFrame } from "@/components/public-frame";
import { publicContent } from "@/lib/content";
export const metadata = {
  title: "Portfolio terms",
  description:
    "Information about using this portfolio, its project previews, and contact features.",
  alternates: { canonical: "/terms" },
};
export default async function Terms() {
  const { entries, resume } = await publicContent();
  return (
    <PublicFrame entries={entries} resume={resume}>
      <main className="shell section legal-page">
        <a className="section-link" href="/">
          Back to portfolio
        </a>
        <span className="eyebrow">Using this portfolio</span>
        <h1 className="heading-1">A little clarity.</h1>
        <div className="legal-prose">
          <h2 className="heading-5">Portfolio content</h2>
          <p className="body-3">
            This site presents the work, learning, and professional background
            of Bakki Mahesh. Project descriptions explain the context of the
            work. Previews may change as the projects develop.
          </p>
          <h2 className="heading-5">Project previews and external links</h2>
          <p className="body-3">
            Project names, screenshots, and linked materials are shown for
            reference. Their inclusion does not grant permission to reuse third
            party assets. External websites have their own terms and privacy
            practices.
          </p>
          <h2 className="heading-5">Messages and meeting requests</h2>
          <p className="body-3">
            Sending an enquiry starts a conversation. It does not establish a
            project agreement or confirm a meeting. Scope, timing, and any
            commercial arrangements are agreed separately.
          </p>
          <h2 className="heading-5">Saved projects and preferences</h2>
          <p className="body-3">
            Saved projects and appearance preferences use your browser storage.
            Clearing that storage removes your saved selection. You can read
            more about messages and optional analytics on the{" "}
            <a href="/privacy">privacy page</a>.
          </p>
          <h2 className="heading-5">Questions or corrections</h2>
          <p className="body-3">
            Use the <a href="/pages/contact">contact page</a> to ask about the
            work or request a correction.
          </p>
        </div>
      </main>
    </PublicFrame>
  );
}
