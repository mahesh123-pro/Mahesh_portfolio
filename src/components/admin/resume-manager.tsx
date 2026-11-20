"use client";
import { useEffect, useState, useCallback } from "react";
import { api, message } from "./api";
import { AssetPicker } from "./asset-picker";
type Resume = {
  id: string;
  assetId: string;
  label: string;
  version: number;
  downloads: number;
  createdAt: string;
};
export function ResumeManager() {
  const [items, setItems] = useState<Resume[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [asset, setAsset] = useState("");
  const [label, setLabel] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const d = await api<{ items: Resume[]; total: number; activeId: string }>(
        `/api/admin/resumes?page=${page}`,
      );
      setItems(d.items);
      setTotal(d.total);
      setActive(d.activeId);
    } catch (e) {
      setError(message(e));
    }
  }, [page]);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">DOCUMENT CONTROL</span>
          <h1>Resume versions</h1>
          <p>
            Only the active version is available at your public download link.
          </p>
        </div>
        {active && (
          <a className="button secondary" href="/api/resume">
            Download active resume
          </a>
        )}
      </div>
      <form
        className="admin-panel resume-create"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await api("/api/admin/resumes", "POST", { assetId: asset, label });
            setNotice("Version created privately. Activate it when ready.");
            setLabel("");
            setAsset("");
            await load();
          } catch (e) {
            setError(message(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Version label
          <input
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. October 2026"
          />
        </label>
        <label>
          PDF from your media library
          <AssetPicker value={asset} onChange={setAsset} pdf />
        </label>
        <button className="button" disabled={!asset || busy}>
          {busy ? "Creating…" : "Create private version"}
        </button>
      </form>
      <p className="field-error" role="alert">
        {error}
      </p>
      <p className="notice" role="status">
        {notice}
      </p>
      <div className="resume-list">
        {items.map((r) => (
          <article className="admin-panel" key={r.id}>
            <div>
              <span className="eyebrow">VERSION {r.version}</span>
              <h2>{r.label}</h2>
              <p>
                {new Date(r.createdAt).toLocaleDateString()} · {r.downloads}{" "}
                tracked downloads
              </p>
            </div>
            <div className="row-actions">
              <a
                className="text-button"
                href={`/api/media/${r.assetId}`}
                target="_blank"
              >
                Download PDF
              </a>
              <button
                className="button secondary"
                onClick={async () => {
                  try {
                    await api("/api/admin/resumes", "PATCH", {
                      activeId: active === r.id ? null : r.id,
                    });
                    setNotice(
                      active === r.id
                        ? "Resume unpublished."
                        : "Public resume updated.",
                    );
                    await load();
                  } catch (e) {
                    setError(message(e));
                  }
                }}
              >
                {active === r.id ? "Deactivate" : "Make active"}
              </button>
              <button
                disabled={active === r.id}
                className="text-button danger"
                onClick={async () => {
                  if (!confirm("Delete this private resume version?")) return;
                  try {
                    await api("/api/admin/resumes", "DELETE", { id: r.id });
                    await load();
                  } catch (e) {
                    setError(message(e));
                  }
                }}
              >
                Delete
              </button>
              {active === r.id && (
                <span className="badge published">Active</span>
              )}
            </div>
          </article>
        ))}
      </div>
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
