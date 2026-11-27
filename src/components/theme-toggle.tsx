"use client";
import { useEffect, useRef, useState } from "react";
import { Sun, Moon } from "@/components/icons";
import { resolveColorScheme } from "@/lib/color-scheme";
export function ThemeToggle() {
  const ref = useRef<HTMLButtonElement>(null);
  const [light, setLight] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: light)");
    const sync = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("mahesh:color-scheme");
      } catch {}
      const scheme = resolveColorScheme(saved, media.matches);
      document.documentElement.dataset.colorScheme = scheme;
      setLight(scheme === "light");
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return (
    <button
      type="button"
      ref={ref}
      className="theme-toggle icon-button"
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={() => {
        const scheme = light ? "dark" : "light";
        try {
          localStorage.setItem("mahesh:color-scheme", scheme);
        } catch {}
        document.documentElement.dataset.colorScheme = scheme;
        setLight(!light);
      }}
    >
      {light ? (
        <Moon size={17} aria-hidden="true" />
      ) : (
        <Sun size={17} aria-hidden="true" />
      )}
    </button>
  );
}
