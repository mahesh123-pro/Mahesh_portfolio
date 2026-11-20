"use client";
import { useEffect, useState, type ReactNode } from "react";
import styles from "./reading-controls.module.scss";
const key = "mahesh:reading:v1";
type Preferences = {
  size: "standard" | "large";
  spacing: "standard" | "relaxed";
};
const defaults: Preferences = { size: "standard", spacing: "standard" };
export function ReadingControls({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [status, setStatus] = useState("");
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      if (value)
        setPreferences({
          size: value.size === "large" ? "large" : "standard",
          spacing: value.spacing === "relaxed" ? "relaxed" : "standard",
        });
    } catch {
      /* Defaults remain usable when storage is unavailable. */
    }
  }, []);
  function update(next: Preferences) {
    setPreferences(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setStatus("Reading preferences saved in this browser.");
    } catch {
      setStatus("Applied for this page. Browser storage is unavailable.");
    }
  }
  return (
    <div
      className={styles.reader}
      data-size={preferences.size}
      data-spacing={preferences.spacing}
    >
      <details className={styles.controls}>
        <summary>Reading preferences</summary>
        <div className={styles.options}>
          <fieldset>
            <legend>Text size</legend>
            {(["standard", "large"] as const).map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={preferences.size === size}
                onClick={() => update({ ...preferences, size })}
              >
                {size === "large" ? "Larger text" : "Standard text"}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>Line spacing</legend>
            {(["standard", "relaxed"] as const).map((spacing) => (
              <button
                key={spacing}
                type="button"
                aria-pressed={preferences.spacing === spacing}
                onClick={() => update({ ...preferences, spacing })}
              >
                {spacing === "relaxed" ? "Relaxed spacing" : "Standard spacing"}
              </button>
            ))}
          </fieldset>
          <button type="button" onClick={() => update(defaults)}>
            Reset preferences
          </button>
          <p role="status">{status}</p>
        </div>
      </details>
      {children}
    </div>
  );
}
