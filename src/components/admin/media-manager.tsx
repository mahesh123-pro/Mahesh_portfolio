"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { File, Upload, Trash2 } from "lucide-react";
import { api, message } from "./api";
import type { Asset } from "./asset-picker";
export function MediaManager() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    try {
      const d = await api<{ items: Asset[]; total: number }>(
        `/api/admin/media?page=${page}`,
      );
      setAssets(d.items);
      setTotal(d.total);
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
          <span className="eyebrow">ASSET STORAGE</span>
          <h1>Media library</h1>
          <p>
            Private by default. Public when referenced by published content.
          </p>
        </div>
      </div>
      <form
        className="upload-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const file = data.get("file") as globalThis.File;
          if (!file?.size) return;
          setBusy(true);
          setError("");
          setNotice("");
          try {
            const r = await fetch("/api/admin/media", {
              method: "POST",
              headers: {
                "Content-Type":
                  file.type ||
                  (file.name.endsWith(".glb")
                    ? "model/gltf-binary"
                    : "application/octet-stream"),
                "x-filename": encodeURIComponent(file.name),
                "x-alt": encodeURIComponent(String(data.get("alt") || "")),
              },
              body: file,
            });
            const b = await r.json();
            if (!r.ok) throw Error(b.error);
            setNotice("File uploaded. Select it in any content editor.");
            form.reset();
            await load();
          } catch (e) {
            setError(message(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Upload size={25} />
        <div>
          <h2>Add an asset</h2>
          <p>
            JPEG, PNG, WebP, PDF or GLB · Maximum 4 MB. Images are optimized to
            WebP.
          </p>
        </div>
        <label>
          File
          <input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.glb"
            required
          />
        </label>
        <label>
          Image description / alt text
          <input
            name="alt"
            maxLength={500}
            placeholder="Describe what’s in the image"
          />
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Uploading…" : "Upload asset"}
        </button>
      </form>
      <p className="field-error" role="alert">
        {error}
      </p>
      <p className="notice" role="status">
        {notice}
      </p>
      <div className="media-grid">
        {assets.map((a) => (
          <article key={a.id} className="media-card">
            <a
              href={`/api/media/${a.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="media-preview"
            >
              {a.mime.startsWith("image/") ? (
                <Image
                  src={`/api/media/${a.id}`}
                  alt={a.alt}
                  width={a.width || 480}
                  height={a.height || 320}
                  unoptimized
                />
              ) : (
                <File size={40} />
              )}
            </a>
            <h3>{a.filename}</h3>
            <p>
              {(a.size / 1024).toFixed(0)} KB · {a.mime}
              {a.width && ` · ${a.width} × ${a.height}`}
            </p>
            <div className="row-actions">
              <button
                className="text-button"
                onClick={async () => {
                  const alt = prompt("Image description", a.alt);
                  if (!alt) return;
                  try {
                    await api(`/api/admin/media/${a.id}`, "PATCH", { alt });
                    await load();
                    setNotice("Description updated.");
                  } catch (e) {
                    setError(message(e));
                  }
                }}
              >
                Edit description
              </button>
              <button
                className="icon-button danger"
                aria-label={`Delete ${a.filename}`}
                onClick={async () => {
                  if (
                    !confirm(
                      `Delete ${a.filename}? Referenced files cannot be deleted.`,
                    )
                  )
                    return;
                  try {
                    await api(`/api/admin/media/${a.id}`, "DELETE");
                    await load();
                  } catch (e) {
                    setError(message(e));
                  }
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <button
              className="text-button"
              onClick={async () => {
                try {
                  const r = await api<{
                    entries: { title: string }[];
                    revisions: number;
                    resumes: number;
                  }>(`/api/admin/media/${a.id}`);
                  setNotice(
                    `Usage: ${r.entries.map((e) => e.title).join(", ") || "no current content"}; ${r.revisions} revisions; ${r.resumes} resume versions.`,
                  );
                } catch (e) {
                  setError(message(e));
                }
              }}
            >
              Check usage
            </button>
          </article>
        ))}
      </div>
      {!assets.length && (
        <p className="empty-state">Upload your first asset to get started.</p>
      )}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          ← Previous
        </button>
        <span>
          {page} / {Math.max(1, Math.ceil(total / 20))}
        </span>
        <button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  );
}
