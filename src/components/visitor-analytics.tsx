"use client";
import { useEffect } from "react";
import { telemetryAllowed } from "@/lib/telemetry-preference";
function allowed() {
  let optOut = false;
  try {
    optOut = localStorage.getItem("portfolio:analytics-opt-out") === "1";
  } catch {
    return false;
  }
  return telemetryAllowed({
    optOut,
    dnt: navigator.doNotTrack,
    gpc: (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl,
  });
}
export function VisitorAnalytics({ enabled = false }: { enabled?: boolean }) {
  useEffect(() => {
    if (!enabled || location.pathname.startsWith("/admin") || !allowed()) return;
    const send = (event: string, path: string) => {
      if (!allowed()) return;
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, path }),
        keepalive: true,
      }).catch(() => {});
    };
    let timer: ReturnType<typeof setTimeout> | undefined = setTimeout(
      () => send("pageview", location.pathname.replace(/\/$/, "") || "/"),
      1500,
    );
    const click = (event: MouseEvent) => {
      const a = (event.target as Element)?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("mailto:")) {
        send("contact_open", "/pages/contact");
        return;
      }
      let url: URL;
      try {
        url = new URL(href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      const path = url.pathname;
      if (path.startsWith("/projects/")) send("project_open", path);
      else if (path === "/api/resume") send("resume_download", "/pages/resume");
      else if (path === "/meet") send("booking_open", path);
      else if (path === "/start-project") send("enquiry_open", path);
      else if (path === "/feedback") send("feedback_open", path);
      else if (path === "/pages/contact" || url.hash === "#contact")
        send("contact_open", "/pages/contact");
    };
    document.addEventListener("click", click, { capture: true });
    return () => {
      clearTimeout(timer);
      timer = undefined;
      document.removeEventListener("click", click, { capture: true });
    };
  }, [enabled]);
  return null;
}
