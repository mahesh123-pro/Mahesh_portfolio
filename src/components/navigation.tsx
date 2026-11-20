"use client";
import { ArrowUpRight, Menu, X, ChevronDown } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./navigation/navigation.module.scss";
import { SiteSearch } from "./site-search";
import type { SearchItem } from "@/lib/search-index";
type NavLink = { title: string; href: string };
const sectionNames: Record<string, string> = {
  projects: "Work",
  about: "About",
  "my-skills": "Skills",
  skills: "Skills",
  experience: "Journey",
  writing: "Writing",
  contact: "Contact",
};
function keyFor(link: NavLink) {
  return link.href.split(/[#/]/).filter(Boolean).at(-1) || "";
}
export function Navigation({
  name,
  links,
  subtitle = "WEB DEVELOPER & ASPIRING CLOUD ENGINEER",
  contactLabel = "Let’s connect",
  searchItems = [],
}: {
  name: string;
  links: NavLink[];
  subtitle?: string;
  contactLabel?: string;
  searchItems?: SearchItem[];
}) {
  const [open, setOpen] = useState(false),
    [explore, setExplore] = useState(false),
    [active, setActive] = useState("");
  const headerRef = useRef<HTMLElement>(null),
    toggleRef = useRef<HTMLButtonElement>(null),
    exploreRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const priority = [
    "projects",
    "about",
    "skills",
    "my-skills",
    "experience",
    "writing",
  ];
  const primary = links
    .filter(
      (l) =>
        priority.includes(keyFor(l)) &&
        !["/projects", "/writing"].includes(l.href),
    )
    .sort((a, b) => priority.indexOf(keyFor(a)) - priority.indexOf(keyFor(b)));
  const secondary = links.filter(
    (l) => !primary.includes(l) && !["contact", "resume"].includes(keyFor(l)),
  );
  const contact =
    links.find((l) => keyFor(l) === "contact")?.href || "/#contact";
  useEffect(() => {
    const targets = links
      .filter((l) => l.href.startsWith("#"))
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items)
          if (item.isIntersecting) setActive(`#${item.target.id}`);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [links]);
  useEffect(() => {
    if (!open && !explore) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setExplore(false);
        (open ? toggleRef : exploreRef).current?.focus();
      }
      if (event.key === "Tab" && open) {
        const nodes = Array.from(
          headerRef.current?.querySelectorAll<HTMLElement>(
            "a[href],button:not([disabled])",
          ) || [],
        ).filter((el) => el.getClientRects().length);
        const first = nodes[0],
          last = nodes.at(-1);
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
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setExplore(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, explore]);
  const close = () => {
    setOpen(false);
    setExplore(false);
  };
  const current = (link: NavLink) =>
    link.href === pathname
      ? ("page" as const)
      : link.href === active
        ? ("location" as const)
        : undefined;
  return (
    <header ref={headerRef} className={styles.header} data-portfolio-header>
      <a href="/" className={styles.brand} title={`${name} home`}>
        <span className={styles.mark}>
          BM<span aria-hidden="true">↗</span>
        </span>
        <span>
          {name}
          <small>{subtitle}</small>
        </span>
      </a>
      <button
        type="button"
        ref={toggleRef}
        className={styles.mobileToggle}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="portfolio-navigation"
        onClick={() => {
          setOpen(!open);
          setExplore(false);
        }}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav
        id="portfolio-navigation"
        className={`${styles.nav} ${open ? styles.open : ""}`}
        aria-label="Main navigation"
      >
        {primary.map((link) => (
          <a
            key={link.href}
            href={link.href}
            aria-current={current(link)}
            onClick={close}
          >
            {sectionNames[keyFor(link)] || link.title}
          </a>
        ))}
        {secondary.length > 0 && (
          <div className={styles.more}>
            <button
              ref={exploreRef}
              type="button"
              aria-expanded={explore}
              aria-controls="explore-navigation"
              onClick={() => setExplore(!explore)}
            >
              More
              <ChevronDown size={13} />
            </button>
            <div
              id="explore-navigation"
              className={styles.dropdown}
              hidden={!explore}
            >
              {secondary.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={current(link)}
                  onClick={close}
                >
                  {link.title}
                  <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          </div>
        )}
        <a href={contact} className={styles.mobileContact} onClick={close}>
          Contact
          <ArrowUpRight size={15} />
        </a>
      </nav>
      <div className={styles.actions}>
        <SiteSearch items={searchItems} />
        <ThemeToggle />
        <a href="/pages/resume" className={styles.resume}>
          Résumé
          <ArrowUpRight size={14} />
        </a>
        <a href={contact} className={styles.contact}>
          {contactLabel}
          <ArrowUpRight size={15} />
        </a>
      </div>
    </header>
  );
}
