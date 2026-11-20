"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { type EntryData, text } from "@/lib/entry-data";
const defaults = {
  disabled: false,
  effect: "Slide up",
  duration: 0.55,
  easing: "easeOut" as "easeOut" | "easeInOut" | "linear",
  repeat: false,
  distance: 18,
};
const MotionPreferences = createContext(defaults);
export const useMotionPreferences = () => useContext(MotionPreferences);
export function MotionProvider({
  data,
  disabled = false,
  children,
}: {
  data?: EntryData;
  disabled?: boolean;
  children: ReactNode;
}) {
  const [deviceReduced, setDeviceReduced] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setDeviceReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return (
    <MotionPreferences.Provider
      value={{
        disabled: disabled || deviceReduced || data?.enabled === "Off",
        effect: text(data, "revealEffect") || "Slide up",
        duration:
          data?.speed === "Fast" ? 0.25 : data?.speed === "Slow" ? 0.9 : 0.55,
        easing:
          data?.easing === "Linear"
            ? "linear"
            : data?.easing === "Smooth"
              ? "easeInOut"
              : "easeOut",
        repeat: data?.replay === "Every visit",
        distance:
          data?.distance === "Subtle"
            ? 8
            : data?.distance === "Expressive"
              ? 32
              : 18,
      }}
    >
      {children}
    </MotionPreferences.Provider>
  );
}
