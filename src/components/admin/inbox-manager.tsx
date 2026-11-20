"use client";
import { useState, useEffect, useCallback } from "react";
import { api, message } from "./api";
import styles from "./inbox.module.scss";
type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  kind?: string | null;
  category?: string | null;
  projectType?: string | null;
  budget?: string | null;
  timeline?: string | null;
  preferredTime?: string | null;
  timeZone?: string | null;
  notes?: string | null;
  followUpAt?: string | null;
  notificationStatus?: string | null;
  notificationAttemptAt?: string | null;
  notificationError?: string | null;
};
function localDate(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function MessageTools({
  item,
  onSaved,
  mailReady,
}: {
  item: Message;
  onSaved: () => Promise<void>;
  mailReady: boolean;
}) {
  const [notes, setNotes] = useState(item.notes || ""),
    [date, setDate] = useState(localDate(item.followUpAt)),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className={styles.tools}>
      <div className={styles.fields}>
        <label>
          Private notes
          <textarea
            value={notes}
            maxLength={4000}
            rows={3}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        <label>
          Follow-up date and time
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <small>Shown in your device’s time zone. Clear to remove.</small>
        </label>
      </div>
      <div className="row-actions">
        <button
          className="button secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setNotice("");
            try {
              await api("/api/admin/inbox", "PATCH", {
                id: item.id,
                notes,
                followUpAt: date ? new Date(date).toISOString() : "",
              });
              setNotice("Private notes and follow-up saved.");
              await onSaved();
            } catch (e) {
              setNotice(message(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Save notes & follow-up
        </button>
        <label>
          Status
          <select
            value={item.status}
            onChange={async (e) => {
              try {
                await api("/api/admin/inbox", "PATCH", {
                  id: item.id,
                  status: e.target.value,
                });
                await onSaved();
              } catch (err) {
                setNotice(message(err));
              }
            }}
          >
            {["new", "read", "replied", "archived"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {item.email && (
          <a
            className="button secondary"
            href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
          >
            Reply by email
          </a>
        )}
        <button
          className="text-button danger"
          onClick={async () => {
            if (
              !confirm(
                "Permanently delete this message, including private notes?",
              )
            )
              return;
            try {
              await api("/api/admin/inbox", "DELETE", { id: item.id });
              await onSaved();
            } catch (e) {
              setNotice(message(e));
            }
          }}
        >
          Delete
        </button>
      </div>
      <div className={styles.delivery}>
        <span>
          Email notification:{" "}
          {item.notificationStatus === "accepted"
            ? "accepted by provider"
            : item.notificationStatus?.replaceAll("_", " ") || "not requested"}
        </span>
        {item.notificationError && <p>{item.notificationError}</p>}
        {item.notificationStatus !== "accepted" && (
          <button
            className="text-button"
            disabled={
              !mailReady ||
              busy ||
              (item.notificationStatus === "sending" &&
                (!item.notificationAttemptAt ||
                  new Date(item.notificationAttemptAt).getTime() >
                    new Date().getTime() - 300000))
            }
            onClick={async () => {
              setBusy(true);
              try {
                const b = await api<{ status: string }>(
                  `/api/admin/inbox/${item.id}/notify`,
                  "POST",
                  {},
                );
                setNotice(
                  `Notification status: ${b.status?.replaceAll("_", " ")}`,
                );
                await onSaved();
              } catch (e) {
                setNotice(message(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Retry notification
          </button>
        )}
      </div>
      <p role="status">{notice}</p>
    </div>
  );
}
export function InboxManager() {
  const [items, setItems] = useState<Message[]>([]),
    [page, setPage] = useState(1),
    [total, setTotal] = useState(0),
    [status, setStatus] = useState(""),
    [kind, setKind] = useState(""),
    [due, setDue] = useState(false),
    [query, setQuery] = useState(""),
    [error, setError] = useState(""),
    [unread, setUnread] = useState(0),
    [followUps, setFollowUps] = useState(0),
    [mailReady, setMailReady] = useState(false);
  const load = useCallback(async () => {
    try {
      const d = await api<{
        items: Message[];
        total: number;
        unread: number;
        followUpsDue: number;
        mailConfigured: boolean;
      }>(
        `/api/admin/inbox?page=${page}&status=${status}&kind=${kind}&due=${due ? 1 : 0}&q=${encodeURIComponent(query)}`,
      );
      setItems(d.items);
      setTotal(d.total);
      setUnread(d.unread);
      setFollowUps(d.followUpsDue);
      setMailReady(d.mailConfigured);
      setError("");
    } catch (e) {
      setError(message(e));
    }
  }, [page, status, kind, due, query]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 150);
    return () => clearTimeout(timer);
  }, [load]);
  return (
    <div className={`admin-content ${styles.inbox}`}>
      <div className="admin-heading">
        <div>
          <span className="eyebrow">
            CONVERSATIONS / FEEDBACK / OPPORTUNITIES
          </span>
          <h1>Your inbox</h1>
          <p>
            Every contact message, project brief, meeting request and private
            suggestion.
          </p>
        </div>
        <a className="button secondary" href="/admin/connections">
          Delivery & setup
        </a>
      </div>
      <div className={styles.stats}>
        <button
          onClick={() => {
            setStatus("new");
            setDue(false);
            setPage(1);
          }}
        >
          <strong>{unread}</strong>Unread messages
        </button>
        <button
          onClick={() => {
            setDue(true);
            setStatus("");
            setPage(1);
          }}
        >
          <strong>{followUps}</strong>Follow-ups due
        </button>
        <div>
          <strong>{total}</strong>Matching messages
        </div>
      </div>
      {!mailReady && (
        <p className="notice">
          Messages are saved. Email alerts need your Gmail app password in
          Vercel. <a href="/admin/connections">View setup</a>.
        </p>
      )}
      <div className="admin-toolbar">
        <input
          aria-label="Search subjects"
          placeholder="Search subjects…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Message status filter"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {["new", "read", "replied", "archived"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Message type filter"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All message types</option>
          {["contact", "feedback", "project", "meeting"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <button
          className="button secondary"
          aria-pressed={due}
          onClick={() => {
            setDue(!due);
            setStatus("");
            setPage(1);
          }}
        >
          Due follow-ups {due ? "on" : "off"}
        </button>
      </div>
      <p className="field-error" role="alert">
        {error}
      </p>
      <div className="inbox-list">
        {items.map((m) => (
          <details key={m.id} className="admin-panel">
            <summary>
              <span className={`badge ${m.status}`}>{m.status}</span>
              <span className="badge">{m.kind || "contact"}</span>
              <strong>{m.subject}</strong>
              <span>
                {m.name || "Anonymous"} ·{" "}
                {new Date(m.createdAt).toLocaleDateString()}
              </span>
              {m.followUpAt && (
                <span
                  className={
                    new Date(m.followUpAt) <= new Date()
                      ? styles.due
                      : undefined
                  }
                >
                  Follow up: {new Date(m.followUpAt).toLocaleString()}
                </span>
              )}
            </summary>
            <div className="message-body">
              {m.email && <a href={`mailto:${m.email}`}>{m.email}</a>}
              <dl className={styles.meta}>
                {Object.entries({
                  Category: m.category,
                  "Project type": m.projectType,
                  Budget: m.budget,
                  Timeline: m.timeline,
                  "Requested time":
                    m.preferredTime &&
                    `${m.preferredTime.replace("T", " ")} (${m.timeZone}) — requires confirmation`,
                })
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
              <p className="pre-wrap">{m.message}</p>
              <MessageTools item={m} onSaved={load} mailReady={mailReady} />
            </div>
          </details>
        ))}
      </div>
      {!items.length && (
        <p className="empty-state">No messages match this view.</p>
      )}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          ← Previous
        </button>
        <span>Page {page}</span>
        <button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  );
}
