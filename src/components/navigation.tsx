"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CaretDown } from "@phosphor-icons/react";
import { ThemeToggle } from "./theme-toggle";
import { SiteSearch } from "./site-search";
import type { SearchItem } from "@/lib/search-index";
import styles from "./navigation/navigation.module.scss";
type NavLink = { title: string; href: string };
const destinations = [
  { title: "Work", key: "projects", fallback: "/projects" },
  { title: "About", key: "about", fallback: "/pages/about" },
  { title: "Skills", key: "skills", fallback: "/stack" },
];
export function Navigation({
  name,
  links,
  contactLabel = "Let’s talk",
  searchItems = [],
}: {
  name: string;
  links: NavLink[];
  subtitle?: string;
  contactLabel?: string;
  searchItems?: SearchItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [explore, setExplore] = useState(false);
  const [active, setActive] = useState("");
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const primary = destinations.map((item) => ({
    title: item.title,
    href:
      links.find(
        (link) => link.href.split(/[#/]/).filter(Boolean).at(-1) === item.key,
      )?.href || item.fallback,
  }));
  const secondary = links.filter(
    (link) =>
      !primary.some((item) => item.href === link.href) &&
      !link.href.endsWith("#contact") &&
      !link.href.endsWith("/contact"),
  );
  const contact =
    links.find((link) => /[#/]contact$/.test(link.href))?.href ||
    "/pages/contact";
  const close = () => {
    setOpen(false);
    setExplore(false);
  };
  useEffect(() => {
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items)
          if (item.isIntersecting) setActive(`#${item.target.id}`);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    links
      .filter((link) => link.href.startsWith("#"))
      .forEach((link) => {
        const element = document.getElementById(link.href.slice(1));
        if (element) observer.observe(element);
      });
    return () => observer.disconnect();
  }, [links]);
  useEffect(() => {
    if (!open && !explore) return;
    const previousOverflow = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        (open ? toggle : more).current?.focus();
      }
      if (event.key === "Tab" && open) {
        const items = Array.from(
          header.current?.querySelectorAll<HTMLElement>(
            "a[href],button:not([disabled]),input:not([disabled])",
          ) || [],
        ).filter((item) => item.getClientRects().length);
        const first = items[0],
          last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setExplore(false);
    };
    const resize = () => {
      if (window.innerWidth > 900) setOpen(false);
    };
    document.addEventListener("keydown", keydown);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open, explore]);
  const current = (href: string) =>
    href === pathname ||
    (href.endsWith("/projects") && pathname.startsWith("/projects")) ||
    (href === "/stack" && pathname === "/pages/my-skills")
      ? ("page" as const)
      : href === active
        ? ("location" as const)
        : undefined;
  return (
    <header className={styles.header} ref={header} data-portfolio-header>
      <a
        className={`title-3 ${styles.brand}`}
        href="/"
        aria-label={`${name}, home`}
        aria-current={pathname === "/" ? "page" : undefined}
      >
        <span className={styles.mark}>
          {name
            .split(/\s+/)
            .map((word) => word[0])
            .slice(0, 2)
            .join("")}
          <b>.</b>
        </span>
        <span>{name}</span>
      </a>
      <nav
        id="portfolio-navigation"
        className={`${styles.nav} ${open ? styles.open : ""}`}
        aria-label="Main navigation"
      >
        {primary.map((link) => (
          <a
            className="title-4"
            key={link.href}
            href={link.href}
            aria-current={current(link.href)}
            onClick={close}
          >
            {link.title}
          </a>
        ))}
        {secondary.length > 0 && (
          <div className={styles.more}>
            <button
              className="title-4"
              ref={more}
              type="button"
              aria-expanded={explore}
              aria-controls="explore-navigation"
              onClick={() => setExplore(!explore)}
            >
              Explore
              <CaretDown
                size={14}
                style={{ transform: explore ? "rotate(180deg)" : undefined }}
              />
            </button>
            <div
              className={styles.dropdown}
              id="explore-navigation"
              hidden={!explore}
            >
              {secondary.map((link) => (
                <a
                  className="title-4"
                  key={link.href}
                  href={link.href}
                  aria-current={current(link.href)}
                  onClick={close}
                >
                  {link.title}
                </a>
              ))}
            </div>
          </div>
        )}
        <a
          className={`button button-md ${styles.mobileContact}`}
          href={contact}
          onClick={close}
        >
          Let’s talk
        </a>
      </nav>
      <div className={styles.actions}>
        <SiteSearch items={searchItems} />
        <ThemeToggle />
        <a className={`button-sm ${styles.contact}`} href={contact}>
          {contactLabel === "Let’s connect" ? "Let’s talk" : contactLabel}
        </a>
      </div>
      <button
        type="button"
        ref={toggle}
        className={`${styles.mobileToggle} ${open ? styles.toggled : ""}`}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="portfolio-navigation"
        onClick={() => {
          setOpen(!open);
          setExplore(false);
        }}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
