"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "@/components/icons";

export function SitePreloader({
  children,
  enabled = true,
  name = "Bakki Mahesh",
  caption = "Web developer & aspiring cloud engineer",
  speed = "Standard",
  motionDisabled = false,
}: {
  children: ReactNode;
  enabled?: boolean;
  name?: string;
  caption?: string;
  speed?: string;
  motionDisabled?: boolean;
}) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<
    "waiting" | "loading" | "leaving" | "done"
  >("waiting");
  const overlay = useRef<HTMLDivElement>(null);
  const dismiss = useRef<() => void>(() => {});
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (phase !== "done" || !restoreFocus.current) return;
    restoreFocus.current = false;
    const main = document.querySelector<HTMLElement>("main");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
  }, [phase]);
  useEffect(() => {
    const root = document.documentElement;
    if (
      !enabled ||
      motionDisabled ||
      pathname.startsWith("/admin") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      root.dataset.portfolioIntro !== "play"
    ) {
      root.dataset.portfolioIntro = "done";
      setPhase("done");
      return;
    }
    let cancelled = false,
      exiting = false,
      minimumReady = false,
      resourcesReady = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const oldOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    setPhase("loading");
    const finish = (skip = false) => {
      if (cancelled || exiting) return;
      exiting = true;
      restoreFocus.current = !!overlay.current?.contains(
        document.activeElement,
      );
      try {
        sessionStorage.setItem("mahesh:welcome:v1", "seen");
      } catch {}
      setPhase("leaving");
      timers.push(
        setTimeout(
          () => {
            if (cancelled) return;
            root.style.overflow = oldOverflow;
            root.dataset.portfolioIntro = "done";
            setPhase("done");
          },
          skip ? 0 : 560,
        ),
      );
    };
    dismiss.current = () => finish(true);
    const tryFinish = () => {
      if (minimumReady && resourcesReady) finish();
    };
    timers.push(
      setTimeout(
        () => {
          minimumReady = true;
          tryFinish();
        },
        speed === "Fast" ? 500 : speed === "Slow" ? 1200 : 900,
      ),
    );
    timers.push(setTimeout(() => finish(), 2200));
    const heroImage = document.querySelector<HTMLImageElement>(
      'section[aria-labelledby="hero-title"] img, .discovery-hero img, .case-browser img',
    );
    Promise.allSettled([
      document.fonts?.ready || Promise.resolve(),
      heroImage?.decode() || Promise.resolve(),
    ]).then(() => {
      if (cancelled) return;
      resourcesReady = true;
      tryFinish();
    });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(true);
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      root.style.overflow = oldOverflow;
      document.removeEventListener("keydown", escape);
      dismiss.current = () => {};
    };
  }, [enabled, motionDisabled, pathname, speed]);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("");
  return (
    <>
      {phase !== "done" &&
        enabled &&
        !motionDisabled &&
        !pathname.startsWith("/admin") && (
          <div
            ref={overlay}
            className="site-preloader"
            data-phase={phase}
            data-testid="site-preloader"
            aria-label="Portfolio introduction"
          >
            <div className="preloader-grid" aria-hidden="true" />
            <div className="preloader-top">
              <span className="preloader-brand">
                {initials}
                <ArrowUpRight size={16} aria-hidden="true" />
              </span>
              <span>PERSONAL PORTFOLIO / {new Date().getFullYear()}</span>
            </div>
            <div className="preloader-center">
              <div className="preloader-symbol" aria-hidden="true">
                <span>{initials}</span>
                <i />
                <b />
              </div>
              <div className="preloader-identity">
                <span className="preloader-eyebrow">
                  THE PERSON. THE IDEAS. THE WORK.
                </span>
                <div className="preloader-name-mask">
                  <p className="preloader-name">
                    {name}
                    <span>.</span>
                  </p>
                </div>
                <p className="preloader-caption">{caption}</p>
                <div className="preloader-disciplines" aria-hidden="true">
                  <span>DESIGN</span>
                  <i />
                  <span>DEVELOP</span>
                  <i />
                  <span>EXPLORE</span>
                </div>
              </div>
            </div>
            <div className="preloader-bottom">
              <div className="preloader-progress">
                <div className="preloader-track" aria-hidden="true">
                  <span />
                </div>
                <span className="preloader-status" role="status">
                  {phase === "leaving"
                    ? "Welcome to my world."
                    : "A little introduction, before the work."}
                </span>
              </div>
              <button type="button" onClick={() => dismiss.current()}>
                Skip intro
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      <div
        className="portfolio-content"
        inert={phase === "loading" || phase === "leaving" ? true : undefined}
      >
        {children}
      </div>
    </>
  );
}
