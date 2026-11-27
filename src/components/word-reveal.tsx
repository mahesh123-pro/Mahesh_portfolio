"use client";
import { useEffect, useRef } from "react";
import { useMotionPreferences } from "./motion-preferences";

export function WordReveal({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { disabled } = useMotionPreferences();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const words = Array.from(
      element.querySelectorAll<HTMLElement>("[data-word]"),
    );
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let watching = false;
    const finish = () =>
      words.forEach((word) => (word.dataset.active = "true"));
    const update = () => {
      frame = 0;
      if (disabled || media.matches) {
        finish();
        return;
      }
      const bounds = element.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(
          1,
          (innerHeight * 0.8 - bounds.top) /
            (bounds.height + innerHeight * 0.18),
        ),
      );
      words.forEach((word, index) => {
        if (progress >= (index + 1) / words.length)
          word.dataset.active = "true";
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !watching) {
        watching = true;
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      } else if (!entry.isIntersecting && watching) {
        watching = false;
        window.removeEventListener("scroll", schedule);
      }
    });
    if (disabled || media.matches) finish();
    else observer.observe(element);
    media.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      media.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [disabled]);
  return (
    <h2
      ref={ref}
      className="heading-2 statement-copy"
      aria-label={lines.join(" ")}
    >
      {lines.map((line) => (
        <span className="statement-line" aria-hidden="true" key={line}>
          {line.split(" ").map((word, index) => (
            <span key={`${word}-${index}`} data-word>
              {word}{" "}
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}
