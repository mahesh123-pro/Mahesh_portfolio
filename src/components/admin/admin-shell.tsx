"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Layers,
  Image,
  FileText,
  Inbox,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { kinds, modules } from "@/lib/registry";
import { InboxBadge } from "./inbox-badge";
export function AdminShell({
  children,
  name,
}: {
  children: React.ReactNode;
  name: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const special = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/content/page", label: "Pages / Add page", icon: FileText },
    { href: "/admin/content/footer", label: "Footer", icon: Layers },
    {
      href: "/admin/content/animations",
      label: "Animation & effects",
      icon: Layers,
    },
    { href: "/admin/media", label: "Media library", icon: Image },
    { href: "/admin/resumes", label: "Resume versions", icon: FileText },
    { href: "/admin/inbox", label: "Inbox", icon: Inbox },
    { href: "/admin/analytics", label: "Analytics", icon: LayoutDashboard },
    { href: "/admin/connections", label: "Connections & setup", icon: Layers },
    { href: "/admin/health", label: "Content health", icon: Layers },
  ];
  return (
    <div className="admin-layout">
      <button
        className="admin-menu icon-button"
        aria-label="Toggle admin navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <Link className="brand" href="/admin">
          <span className="brand-mark">
            BM
            <span />
          </span>
          <span>
            Bakki Mahesh<small>CONTENT STUDIO</small>
          </span>
        </Link>
        <span className="sidebar-label">WORKSPACE</span>
        {special.map((s) => (
          <Link
            onClick={() => setOpen(false)}
            className={path === s.href ? "active" : ""}
            key={s.href}
            href={s.href}
          >
            <s.icon size={16} />
            {s.label}
            {s.href === "/admin/inbox" && <InboxBadge />}
          </Link>
        ))}
        <span className="sidebar-label">PORTFOLIO CONTENT</span>
        {kinds
          .filter((k) => k !== "page" && k !== "footer" && k !== "animations")
          .map((k) => (
            <Link
              onClick={() => setOpen(false)}
              className={path === `/admin/content/${k}` ? "active" : ""}
              href={`/admin/content/${k}`}
              key={k}
            >
              <Layers size={15} />
              {modules[k].label}
            </Link>
          ))}
        <div className="sidebar-bottom">
          <a href="/" target="_blank" rel="noopener noreferrer">
            View portfolio
            <ArrowUpRight size={15} />
          </a>
          <button
            onClick={async () => {
              try {
                const r = await fetch("/api/auth/sign-out", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: "{}",
                });
                if (!r.ok) throw Error("Sign out failed.");
                router.replace("/admin/login");
                router.refresh();
              } catch {
                setError("Sign out failed. Try again.");
              }
            }}
          >
            <LogOut size={15} />
            Sign out
          </button>
          <small>{name}</small>
          <small role="alert">{error}</small>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            <i className="status-dot" />
            PRIVATE WORKSPACE
          </span>
          <a className="text-button" href="/admin/preview" target="_blank">
            Preview drafts
            <ArrowUpRight size={14} />
          </a>
        </header>
        {children}
      </div>
    </div>
  );
}
