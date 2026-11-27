"use client";
import { useState } from "react";
import { Check, Copy } from "@/components/icons";
export function CodeCopy({ code }: { code: string }) {
  const [state, setState] = useState("Copy code");
  return (
    <button
      type="button"
      aria-label={state}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setState("Copied");
        } catch {
          setState("Copy unavailable");
        }
      }}
    >
      {state === "Copied" ? (
        <Check size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      {state}
      <span className="sr-only" role="status">
        {state === "Copy code" ? "" : state}
      </span>
    </button>
  );
}
