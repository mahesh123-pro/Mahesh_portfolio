"use client";
import { useEffect, useRef, useState } from "react";
import { Search, X, ArrowUpRight } from "@/components/icons";
import type { SearchItem } from "@/lib/search-index";
import styles from "./site-search.module.scss";
export function SiteSearch({ items }: { items: SearchItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const open = () => {
    if (!dialog.current?.open) {
      setQuery("");
      dialog.current?.showModal();
      input.current?.focus();
    }
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !target.closest("input,textarea,select,[contenteditable=true]")
      ) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const filtered = items
    .filter((item) =>
      `${item.title} ${item.category} ${item.keywords}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .slice(0, 30);
  return (
    <>
      <button
        ref={trigger}
        className={styles.trigger}
        onClick={open}
        aria-label="Search portfolio"
        aria-haspopup="dialog"
      >
        <Search size={18} />
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="portfolio-search-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            dialog.current?.close();
          }
        }}
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.heading}>
            <h2 id="portfolio-search-title">Find something worth exploring.</h2>
            <button
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <label className={styles.field}>
            <Search size={19} />
            <span className="sr-only">Search pages, projects and writing</span>
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Projects, technologies, writing…"
              type="search"
            />
          </label>
          <p className={styles.hint} role="status">
            {filtered.length
              ? `${filtered.length} results · Tab to explore · Esc to close`
              : "No matches. Try another title or technology."}
          </p>
          <ul className={styles.results}>
            {filtered.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => dialog.current?.close()}>
                  <span>
                    <small>{item.category}</small>
                    {item.title}
                  </span>
                  <ArrowUpRight size={18} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
