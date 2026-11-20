"use client";
import { useState } from "react";
import { api, message } from "./api";
export function FollowUpAction() {
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        type="button"
        className="button secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const result = await api<{ sent: number; configured: boolean }>(
              "/api/admin/follow-ups",
              "POST",
              {},
            );
            setNotice(
              result.configured
                ? `${result.sent} follow-up reminders accepted by your email provider.`
                : "Email delivery is not configured. Your follow-ups are still visible in the inbox.",
            );
          } catch (e) {
            setNotice(message(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Sending…" : "Email due follow-up reminders"}
      </button>
      <p role="status">{notice}</p>
    </div>
  );
}
