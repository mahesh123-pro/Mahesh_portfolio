"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPreferences } from "./motion-preferences";
const easings = {
  easeOut: "cubic-bezier(.22,1,.36,1)",
  easeInOut: "cubic-bezier(.22,1,.36,1)",
  linear: "cubic-bezier(.22,1,.36,1)",
};
export function Reveal({
  children,
  className = "",
  effect,
  speed,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  effect?: string;
  speed?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const preferences = useMotionPreferences();
  const selected =
    !effect || effect === "Use website setting" ? preferences.effect : effect;
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      preferences.disabled ||
      selected === "None" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const distance = Math.min(preferences.distance, 32);
    const transform =
      selected === "Zoom"
        ? "scale(.98)"
        : selected === "Slide left"
          ? `translateX(${distance}px)`
          : selected === "Fade"
            ? "none"
            : `translateY(${distance}px)`;
    let animations: Animation[] = [];
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items) {
          if (item.isIntersecting) {
            animations.forEach((animation) => animation.cancel());
            animations = [
              el.animate(
                [
                  { opacity: 0, transform },
                  { opacity: 1, transform: "none" },
                ],
                {
                  duration:
                    (speed === "Fast" ? 0.6 : speed === "Slow" ? 0.8 : 0.7) *
                    1000,
                  delay: delay * 1000,
                  easing: easings[preferences.easing],
                },
              ),
            ];
            // Stagger the heading and supporting copy without hiding the section.
            const heading = el.querySelector<HTMLElement>(
              ":scope > .section-heading",
            );
            if (heading) {
              Array.from(heading.children).forEach((child, index) => {
                animations.push(
                  child.animate(
                    [
                      { opacity: 0.6, transform },
                      { opacity: 1, transform: "none" },
                    ],
                    {
                      duration: preferences.duration * 1000,
                      delay: (delay + index * 0.09) * 1000,
                      easing: easings[preferences.easing],
                    },
                  ),
                );
              });
            }
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.06 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [
    preferences.disabled,
    preferences.distance,
    preferences.duration,
    preferences.easing,
    preferences.repeat,
    selected,
    speed,
    delay,
  ]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null),
    preferences = useMotionPreferences();
  useEffect(() => {
    if (
      preferences.disabled ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (ref.current)
        ref.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [preferences.disabled]);
  return preferences.disabled ? null : (
    <div
      ref={ref}
      className="scroll-progress"
      style={{ transform: "scaleX(0)" }}
      aria-hidden="true"
    />
  );
}
