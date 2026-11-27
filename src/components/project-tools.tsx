"use client";
import { useEffect, useState } from "react";
import { Bookmark, Link as LinkIcon } from "@/components/icons";
const key = "mahesh:saved-projects:v1";
const event = "mahesh:saved-projects";
function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string").slice(0, 100)
      : [];
  } catch {
    return [];
  }
}
export function useSavedProjects() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const update = () => setSaved(readSaved());
    update();
    window.addEventListener(event, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(event, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return saved;
}
export function SaveProject({ slug, title }: { slug: string; title: string }) {
  const saved = useSavedProjects();
  const active = saved.includes(slug);
  const [error, setError] = useState(false);
  return (
    <>
      <button
        className="button secondary"
        aria-pressed={active}
        aria-label={`${active ? "Unsave" : "Save"} ${title}`}
        onClick={() => {
          try {
            const current = readSaved();
            localStorage.setItem(
              key,
              JSON.stringify(
                current.includes(slug)
                  ? current.filter((s) => s !== slug)
                  : [...current.slice(-99), slug],
              ),
            );
            window.dispatchEvent(new Event(event));
            setError(false);
          } catch {
            setError(true);
          }
        }}
      >
        <Bookmark size={15} fill={active ? "currentColor" : "none"} />
        {active ? "Saved" : "Save"}
      </button>
      {error && <span role="status">Browser storage is unavailable.</span>}
    </>
  );
}
export function ShareProject() {
  const [status, setStatus] = useState("");
  return (
    <>
      <button
        className="button secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              `${location.origin}${location.pathname}`,
            );
            setStatus("Link copied");
          } catch {
            setStatus(
              "Copy the URL from your address bar to share this project.",
            );
          }
        }}
      >
        <LinkIcon size={15} />
        Copy project link
      </button>
      <span role="status">{status}</span>
    </>
  );
}
