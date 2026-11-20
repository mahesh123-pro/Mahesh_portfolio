import { db } from "@/lib/db";
import { mailConfigured } from "@/lib/message-notifications";
import { FollowUpAction } from "@/components/admin/follow-up-action";
import { text } from "@/lib/entry-data";
export default async function Connections() {
  const [state, settings] = await Promise.all([
    db.siteState.findUnique({ where: { key: "main" } }),
    db.contentEntry.findFirst({
      where: { kind: "settings", status: "published" },
    }),
  ]);
  const data = settings?.data as Record<string, string | boolean> | undefined;
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">CONTACT / DELIVERY / PUBLISHING</span>
          <h1>Connections & setup</h1>
          <p>Messages are saved even when email delivery is unavailable.</p>
        </div>
        <a className="button secondary" href="/admin/inbox">
          Open inbox
        </a>
      </div>
      <section className="admin-panel">
        <h2>Gmail notifications</h2>
        <p>
          {mailConfigured()
            ? "SMTP credentials are configured. Provider acceptance is shown on each message; this does not guarantee inbox delivery."
            : "Gmail app password is missing. Contact messages, feedback, project briefs and meeting requests still save normally."}
        </p>
        <p>
          Owner email notifications:{" "}
          {data?.emailNotifications ? "enabled" : "disabled"} in Website
          settings.
        </p>
        <p>
          Add <code>SMTP_PASSWORD</code> privately in Vercel using a Google app
          password. Never use your normal Google password here. Google requires
          2-Step Verification for app passwords.
        </p>
        <p>
          <a
            href="https://myaccount.google.com/apppasswords"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google app passwords ↗
          </a>{" "}
          ·{" "}
          <a
            href="https://vercel.com/mahesh123-pros-projects/portfolio-v2/settings/environment-variables"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vercel environment variables ↗
          </a>
        </p>
        <p>
          Configured server fields: SMTP_HOST, SMTP_PORT, SMTP_USER,
          NOTIFICATION_FROM, NOTIFICATION_TO. The password remains server-only.
          Redeploy after changing environment variables.
        </p>
      </section>
      <section className="admin-panel">
        <h2>Follow-up reminders</h2>
        <p>
          Set a private follow-up date on any message. Due reminders are always
          visible in the inbox. A daily digest runs at 09:00 Asia/Kolkata when
          cron authentication and Gmail delivery are configured.
        </p>
        <p>
          Cron authentication:{" "}
          {process.env.CRON_SECRET ? "configured" : "not configured"}.
        </p>
        <FollowUpAction />
      </section>
      <section className="admin-panel">
        <h2>Meeting requests</h2>
        <p>
          {text(data, "bookingUrl")
            ? "An external booking URL is configured."
            : "Visitors can suggest a date and time through /meet. These are requests and need your confirmation."}
        </p>
        <a href="/admin/content/settings">Edit booking URL and instructions</a>
      </section>
      <section className="admin-panel">
        <h2>Availability, résumé and writing</h2>
        <p>Résumé PDF: {state?.activeResumeId ? "published" : "not active"}.</p>
        <div className="row-actions">
          <a href="/admin/content/profile">Edit availability</a>
          <a href="/admin/resumes">Manage résumé versions</a>
          <a href="/admin/content/post">Write an article</a>
          <a href="/admin/analytics">View anonymous activity</a>
        </div>
      </section>
    </div>
  );
}
