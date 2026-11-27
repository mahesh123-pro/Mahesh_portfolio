"use client";
import { Printer } from "@/components/icons";
export function PrintButton() {
  return (
    <button
      type="button"
      className="button secondary"
      onClick={() => window.print()}
    >
      Print / Save as PDF <Printer size={16} />
    </button>
  );
}
