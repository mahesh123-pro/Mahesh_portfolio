"use client";
import { useEffect, useState } from "react";
export function InboxBadge() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const update = async () => {
      try {
        const r = await fetch("/api/admin/inbox?summary=1", {
          cache: "no-store",
        });
        if (r.ok) {
          const b = await r.json();
          if (!cancelled) setCount(b.unread);
        }
      } catch {}
    };
    void update();
    const timer = setInterval(() => {
      if (!document.hidden) void update();
    }, 60000);
    window.addEventListener("focus", update);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  return count ? (
    <span className="badge" aria-label={`${count} unread messages`}>
      {count}
    </span>
  ) : null;
}
