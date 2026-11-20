import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { db } from "@/lib/db";
export default async function Dashboard() {
  const [
    published,
    drafts,
    skills,
    experience,
    certifications,
    messages,
    state,
    activity,
  ] = await Promise.all([
    db.contentEntry.count({ where: { kind: "project", status: "published" } }),
    db.contentEntry.count({ where: { kind: "project", status: "draft" } }),
    db.contentEntry.count({ where: { kind: "skill" } }),
    db.contentEntry.count({ where: { kind: "experience" } }),
    db.contentEntry.count({ where: { kind: "certification" } }),
    db.contactSubmission.count({ where: { status: "new" } }),
    db.siteState.findUnique({ where: { key: "main" } }),
    db.auditLog.findMany({ take: 12, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL</span>
          <h1>Your portfolio, at a glance.</h1>
          <p>Make something worth sharing. Keep it up to date.</p>
        </div>
        <Link className="button" href="/admin/content/project">
          <Plus size={16} />
          Manage projects
        </Link>
      </div>
      <div className="dashboard-stats">
        {[
          ["Published projects", published, "project"],
          ["Draft projects", drafts, "project"],
          ["Skills", skills, "skill"],
          ["Experience entries", experience, "experience"],
          ["Certifications", certifications, "certification"],
          ["New messages", messages, "inbox"],
        ].map(([label, value, link]) => (
          <Link
            key={label}
            href={link === "inbox" ? "/admin/inbox" : `/admin/content/${link}`}
          >
            <span>
              {label}
              <ArrowUpRight size={16} />
            </span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <div className="dashboard-panels">
        <section className="admin-panel">
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h2>A portfolio that grows with you.</h2>
          <p>
            Save drafts while you work. Preview the full experience, then
            publish when you’re ready.
          </p>
          <div className="hero-actions">
            <Link className="button secondary" href="/admin/content/profile">
              Edit profile
              <ArrowUpRight size={15} />
            </Link>
            <Link className="text-button" href="/admin/preview">
              Preview drafts
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="resume-status">
            <span className="status-dot" />
            Resume: {state?.activeResumeId ? "Published" : "Not published"}
            <Link href="/admin/resumes">Manage →</Link>
          </div>
        </section>
        <section className="admin-panel">
          <h2>Recent activity</h2>
          <div className="activity-list">
            {activity.map((a) => (
              <div key={a.id}>
                <span>
                  {a.action.replaceAll("-", " ")}
                  <small>{a.target}</small>
                </span>
                <time>
                  {a.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
                </time>
              </div>
            ))}
            {!activity.length && (
              <p className="muted">Your editing activity will appear here.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
