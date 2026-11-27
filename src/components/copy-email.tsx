"use client";
import { useState, useEffect, useRef } from "react";
import { Check, Copy } from "@/components/icons";
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <span className="copy-email-wrap">
      <button
        type="button"
        className="copy-email"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setError(false);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 2500);
          } catch {
            setError(true);
          }
        }}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        <span>{copied ? "Email copied" : "Copy email"}</span>
      </button>
      <span className="sr-only" role="status">
        {copied ? "Email address copied to clipboard." : ""}
      </span>
      {error && (
        <a className="copy-email-fallback" href={`mailto:${email}`}>
          {email}
        </a>
      )}
    </span>
  );
}
