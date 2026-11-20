"use client";
import { useEffect, useState } from "react";
export function PrivacyChoice() {
  const [off, setOff] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      setOff(localStorage.getItem("portfolio:analytics-opt-out") === "1");
    } catch {
      setNotice("Your browser does not allow saving this preference.");
    }
  }, []);
  return (
    <div>
      <button
        className="button secondary"
        type="button"
        aria-pressed={off}
        onClick={() => {
          try {
            localStorage.setItem(
              "portfolio:analytics-opt-out",
              off ? "0" : "1",
            );
            setOff(!off);
            setNotice(
              off
                ? "Anonymous counts are enabled for future visits."
                : "Anonymous counts are disabled in this browser.",
            );
          } catch {
            setNotice("Your browser could not save this preference.");
          }
        }}
      >
        {off ? "Allow anonymous counts" : "Disable anonymous counts"}
      </button>
      <p role="status">{notice}</p>
    </div>
  );
}
