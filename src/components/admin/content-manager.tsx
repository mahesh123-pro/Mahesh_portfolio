"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { Appearance } from "../appearance";
import { Reveal } from "../motion-system";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  History,
  ArrowUpRight,
} from "lucide-react";
import {
  modules,
  type Kind,
  type Entry,
  type EntryData,
  type Field,
  entrySchema,
  dataSchema,
} from "@/lib/registry";
import { api, message } from "./api";
import { AssetPicker } from "./asset-picker";
import { contentDraft, type ContentDraft as Draft } from "@/lib/content-draft";
function draftSnapshot(draft: Draft) {
  return JSON.stringify({
    title: draft.title,
    slug: draft.slug,
    status: draft.status,
    order: draft.order,
    featured: draft.featured,
    data: Object.fromEntries(
      Object.entries(draft.data).sort(([a], [b]) => a.localeCompare(b)),
    ),
  });
}
export function ContentManager({ kind }: { kind: Kind }) {
  const mod = modules[kind];
  const [items, setItems] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revisions, setRevisions] = useState<
    | {
        id: string;
        createdAt: string;
        snapshot: { title: string; revision: number };
      }[]
    | null
  >(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api<{ items: Entry[]; total: number }>(
        `/api/admin/content/${kind}?page=${page}&q=${encodeURIComponent(query)}&status=${filter}`,
      );
      setItems(d.items);
      setTotal(d.total);
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }, [kind, page, query, filter]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 150);
    return () => clearTimeout(timer);
  }, [load]);
  function edit(item?: Entry) {
    setError("");
    setNotice("");
    setRevisions(null);
    const next: Draft = item
      ? contentDraft(item)
      : {
          title: "",
          slug: "singleton" in mod ? "main" : "",
          status: "draft",
          order: total * 10,
          featured: false,
          data: {},
        };
    setDraft(next);
    setSavedSnapshot(draftSnapshot(next));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { id, ...body } = contentDraft(draft);
      const parsed = entrySchema.parse({
        ...body,
        data: dataSchema(kind).parse(body.data),
      });
      const saved = await api<Entry>(
        `/api/admin/content/${kind}${id ? `/${id}` : ""}`,
        id ? "PATCH" : "POST",
        parsed,
      );
      setDraft(contentDraft(saved));
      setSavedSnapshot(draftSnapshot(saved));
      setNotice(`Saved as ${saved.status}.`);
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: Entry) {
    if (
      !confirm(`Permanently delete “${item.title}” and its revision history?`)
    )
      return;
    setError("");
    try {
      await api(`/api/admin/content/${kind}/${item.id}`, "DELETE");
      setNotice("Entry deleted.");
      await load();
    } catch (e) {
      setError(message(e));
    }
  }
  async function reorder(item: Entry, direction: number) {
    setError("");
    try {
      await api(`/api/admin/content/${kind}/${item.id}`, "PATCH", {
        title: item.title,
        slug: item.slug,
        status: item.status,
        order: Math.max(0, item.order + direction * 10),
        featured: item.featured,
        data: item.data,
        revision: item.revision,
      });
      await load();
    } catch (e) {
      setError(message(e));
    }
  }
  function fieldValue(field: Field, value: EntryData[string]) {
    if (!draft) return;
    setDraft({ ...draft, data: { ...draft.data, [field.key]: value } });
  }
  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">CONTENT COLLECTION</span>
          <h1>{mod.label}</h1>
          <p>
            {kind === "footer"
              ? "Edit your website footer text, links, and visibility. Save as published to apply changes across the website."
              : kind === "page"
                ? "Create About, Side Hustle, or any other page. Add content and images, preview privately, then publish."
                : `${total} ${total === 1 ? "entry" : "entries"} · Draft privately. Publish deliberately.`}
          </p>
        </div>
        <button
          className="button"
          onClick={() => edit()}
          disabled={"singleton" in mod && total > 0}
        >
          <Plus size={16} />
          {kind === "page" ? "Add page" : "New entry"}
        </button>
      </div>
      <p className="notice" role="status">
        {notice}
      </p>
      <p className="field-error" role="alert">
        {error}
      </p>
      <div className="admin-toolbar">
        <label className="search-box">
          <Search size={16} />
          <span className="sr-only">Search entries</span>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search entries…"
          />
        </label>
        <select
          aria-label="Filter by publication status"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {["draft", "published", "archived"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="content-table">
        <div className="table-head">
          <span>ENTRY</span>
          <span>STATUS</span>
          <span>ORDER</span>
          <span>ACTIONS</span>
        </div>
        {loading ? (
          <p className="empty-state">Loading collection…</p>
        ) : (
          items.map((item) => (
            <div className="table-row" key={item.id}>
              <button className="entry-title" onClick={() => edit(item)}>
                {item.title}
                <small>/{item.slug}</small>
              </button>
              <span className={`badge ${item.status}`}>{item.status}</span>
              <div className="order-controls">
                <button
                  aria-label={`Move ${item.title} up`}
                  onClick={() => void reorder(item, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <span>{item.order}</span>
                <button
                  aria-label={`Move ${item.title} down`}
                  onClick={() => void reorder(item, 1)}
                >
                  <ArrowDown size={13} />
                </button>
              </div>
              <div className="row-actions">
                <button
                  className="icon-button"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => edit(item)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-button danger"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => void remove(item)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
        {!loading && !items.length && (
          <p className="empty-state">
            No entries yet. Create your first one to get started.
          </p>
        )}
      </div>
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          ← Previous
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(total / 20))}
        </span>
        <button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>
          Next →
        </button>
      </div>
      {draft && (
        <div className="editor-overlay">
          <section className="editor-panel" aria-label={`Edit ${mod.label}`}>
            <div className="editor-heading">
              <div>
                <span className="eyebrow">
                  {draft.id ? "EDIT ENTRY" : "CREATE ENTRY"}
                </span>
                <h2>{draft.title || mod.label}</h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close editor"
                onClick={() => {
                  if (
                    draftSnapshot(draft) === savedSnapshot ||
                    confirm("Close the editor? Unsaved changes will be lost.")
                  )
                    setDraft(null);
                }}
              >
                <X />
              </button>
            </div>
            <form onSubmit={save}>
              <div className="editor-fields">
                {kind === "animations" && (
                  <div
                    className="settings-preview"
                    aria-label="Animation preview"
                  >
                    <Appearance animations={draft.data}>
                      <Reveal
                        className="hero-copy"
                        key={JSON.stringify(draft.data)}
                      >
                        <span className="eyebrow">LIVE EFFECT PREVIEW</span>
                        <h3>Ideas in motion.</h3>
                        <p>
                          Change the effect or speed to replay this preview.
                          Reduced-motion preferences are always respected.
                        </p>
                        <a
                          className="button"
                          href="#animation-controls"
                          onClick={(e) => e.preventDefault()}
                        >
                          Hover to preview
                        </a>
                      </Reveal>
                    </Appearance>
                  </div>
                )}
                <div className="form-two">
                  <label>
                    Title
                    <input
                      required
                      maxLength={160}
                      value={draft.title}
                      onChange={(e) =>
                        setDraft({ ...draft, title: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {kind === "page"
                      ? "Page URL slug (e.g. about or side-hustle)"
                      : "Slug"}
                    <input
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      disabled={"singleton" in mod}
                      value={draft.slug}
                      onChange={(e) =>
                        setDraft({ ...draft, slug: e.target.value })
                      }
                    />
                    {kind === "page" && draft.slug && (
                      <small>Website URL: /pages/{draft.slug}</small>
                    )}
                  </label>
                </div>
                {(mod.fields as Field[]).map((field) => (
                  <Fragment key={field.key}>
                    {kind === "settings" &&
                      ["sectionSpacing", "brandSubtitle"].includes(
                        field.key,
                      ) && (
                        <div className="editor-group-heading">
                          <h3>
                            {field.key === "sectionSpacing"
                              ? "Layout & interaction"
                              : "Branding & announcements"}
                          </h3>
                          <p>
                            {field.key === "sectionSpacing"
                              ? "Adjust page rhythm, surfaces, navigation, and animations."
                              : "Customize the header, announcement banner, and footer copy."}
                          </p>
                        </div>
                      )}
                    {kind === "settings" && field.key === "websiteTheme" && (
                      <>
                        <div className="editor-group-heading">
                          <h3>Appearance</h3>
                          <p>
                            Shape your website’s visual identity. Publish to
                            apply your choices to the portfolio.
                          </p>
                        </div>
                        <div
                          className="settings-preview"
                          aria-label="Appearance preview"
                        >
                          <Appearance settings={draft.data}>
                            <span className="eyebrow">
                              YOUR VISUAL IDENTITY
                            </span>
                            <h3>A space for your next idea.</h3>
                            <p>
                              A preview of your theme, typography, and accent
                              color.
                            </p>
                            <span className="preview-chip">
                              Selected work ↗
                            </span>
                          </Appearance>
                        </div>
                      </>
                    )}
                    <label
                      key={field.key}
                      className={
                        field.type === "checkbox" ? "checkbox-label" : ""
                      }
                    >
                      {field.label}
                      {field.type === "textarea" ? (
                        <textarea
                          rows={5}
                          value={String(draft.data[field.key] ?? "")}
                          onChange={(e) => fieldValue(field, e.target.value)}
                        />
                      ) : field.type === "list" ? (
                        <textarea
                          rows={4}
                          value={(
                            (draft.data[field.key] as string[]) ?? []
                          ).join("\n")}
                          onChange={(e) =>
                            fieldValue(field, e.target.value.split("\n"))
                          }
                          onBlur={() =>
                            fieldValue(
                              field,
                              (
                                (draft.data[field.key] as string[]) ?? []
                              ).filter((s) => s.trim()),
                            )
                          }
                          placeholder="One item per line"
                        />
                      ) : field.type === "checkbox" ? (
                        <input
                          type="checkbox"
                          checked={!!draft.data[field.key]}
                          onChange={(e) => fieldValue(field, e.target.checked)}
                        />
                      ) : field.type === "asset" ? (
                        <AssetPicker
                          value={String(draft.data[field.key] ?? "")}
                          onChange={(v) => fieldValue(field, v)}
                        />
                      ) : field.type === "assets" ? (
                        <div className="asset-list">
                          {((draft.data[field.key] as string[]) ?? []).map(
                            (a, i) => (
                              <div key={i}>
                                <AssetPicker
                                  value={a}
                                  onChange={(v) =>
                                    fieldValue(
                                      field,
                                      (draft.data[field.key] as string[]).map(
                                        (old, j) => (j === i ? v : old),
                                      ),
                                    )
                                  }
                                />
                                <button
                                  type="button"
                                  className="text-button danger"
                                  onClick={() =>
                                    fieldValue(
                                      field,
                                      (
                                        draft.data[field.key] as string[]
                                      ).filter((_, j) => j !== i),
                                    )
                                  }
                                >
                                  Remove
                                </button>
                              </div>
                            ),
                          )}
                          <button
                            type="button"
                            className="button secondary"
                            onClick={() =>
                              fieldValue(field, [
                                ...((draft.data[field.key] as string[]) ?? []),
                                "",
                              ])
                            }
                          >
                            Add gallery image
                          </button>
                        </div>
                      ) : field.type === "select" ? (
                        <select
                          value={String(draft.data[field.key] ?? "")}
                          onChange={(e) =>
                            fieldValue(field, e.target.value || undefined)
                          }
                        >
                          <option value="">Choose…</option>
                          {field.options?.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={
                            field.type === "number"
                              ? "number"
                              : field.type === "date"
                                ? "date"
                                : field.type === "url"
                                  ? "url"
                                  : "text"
                          }
                          min={field.type === "number" ? 0 : undefined}
                          max={field.type === "number" ? 100 : undefined}
                          value={String(draft.data[field.key] ?? "")}
                          onChange={(e) =>
                            fieldValue(
                              field,
                              field.type === "number"
                                ? e.target.value === ""
                                  ? undefined
                                  : Number(e.target.value)
                                : e.target.value,
                            )
                          }
                        />
                      )}
                    </label>
                  </Fragment>
                ))}
                <div className="form-two">
                  <label>
                    Display order
                    <input
                      type="number"
                      min={0}
                      value={draft.order}
                      onChange={(e) =>
                        setDraft({ ...draft, order: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Publication status
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDraft({ ...draft, status: e.target.value })
                      }
                    >
                      {["draft", "published", "archived"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {kind === "project" && (
                  <label className="checkbox-label">
                    Featured project
                    <input
                      type="checkbox"
                      checked={draft.featured}
                      onChange={(e) =>
                        setDraft({ ...draft, featured: e.target.checked })
                      }
                    />
                  </label>
                )}
                <p className="field-error" role="alert">
                  {error}
                </p>
                <p className="notice" role="status">
                  {notice}
                </p>
              </div>
              <div className="editor-actions">
                <button className="button" disabled={busy}>
                  <Save size={16} />
                  {busy ? "Saving…" : `Save ${draft.status}`}
                </button>
                {draft.id && (
                  <>
                    <a
                      href={
                        kind === "page"
                          ? `/admin/preview/pages/${draft.id}`
                          : kind === "post"
                            ? `/admin/preview/posts/${draft.id}`
                            : kind === "project"
                              ? `/admin/preview/projects/${draft.id}`
                              : "/admin/preview"
                      }
                      target="_blank"
                      className="text-button"
                    >
                      Preview saved content
                      <ArrowUpRight size={14} />
                    </a>
                    <button
                      type="button"
                      className="text-button"
                      onClick={async () => {
                        try {
                          setRevisions(
                            await api(`/api/admin/revisions/${draft.id}`),
                          );
                        } catch (e) {
                          setError(message(e));
                        }
                      }}
                    >
                      <History size={15} />
                      History
                    </button>
                  </>
                )}
              </div>
            </form>
            {revisions && (
              <div className="revision-list">
                <h3>Previous versions</h3>
                <p className="muted">
                  Restoring saves the previous version as a draft.
                </p>
                {revisions.map((r) => (
                  <div key={r.id}>
                    <span>
                      Version {r.snapshot.revision} ·{" "}
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                    <button
                      className="text-button"
                      onClick={async () => {
                        if (!confirm("Restore this version as a draft?"))
                          return;
                        try {
                          const saved = await api<Entry>(
                            `/api/admin/revisions/${draft.id}`,
                            "POST",
                            { revisionId: r.id },
                          );
                          setDraft(contentDraft(saved));
                          setSavedSnapshot(draftSnapshot(saved));
                          setNotice("Revision restored as draft.");
                          setRevisions(null);
                          await load();
                        } catch (e) {
                          setError(message(e));
                        }
                      }}
                    >
                      Restore
                    </button>
                  </div>
                ))}
                {!revisions.length && <p>No prior revisions.</p>}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
