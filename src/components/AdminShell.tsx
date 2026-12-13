"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import SignOut from "@/components/SignOut";

type Item = { href: string; label: string; icon: string };
const groups: { label: string; items: Item[] }[] = [
  {
    label: "Workspace",
    items: [{
      href: "/admin",
      label: "Overview",
      icon: "⌂"
    },
    {
      href:
        "/admin/inbox",
      label: "Inbox",
      icon: "✉"
    }
    ]
  },
  {
    label: "Content",
    items: [{
      href: "/admin/projects",
      label: "Projects",
      icon: "▧"
    }, {
      href: "/admin/writing",
      label: "Writing",
      icon: "✎"
    }, {
      href: "/admin/services",
      label: "Services",
      icon: "◇"
    }, {
      href: "/admin/content",
      label: "Content",
      icon: "▶"
    }, {
      href: "/admin/media",
      label: "Media",
      icon: "▦"
    }]
  },
  {
    label: "Pages",
    items: [{
      href: "/admin/home",
      label: "Home",
      icon: "⌂"
    }, {
      href: "/admin/about",
      label: "About",
      icon: "◎"
    }, {
      href: "/admin/resume",
      label: "Resume",
      icon: "▤"
    }]
  },
  {
    label: "Site",
    items: [{
      href: "/admin/settings",
      label: "Settings",
      icon: "⚙"
    }, {
      href: "/admin/security",
      label: "Security",
      icon: "◈"
    }]
  },
];

export default function AdminShell({ children, unread, siteName }: { children: React.ReactNode; unread: number; siteName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [liveUnread, setLiveUnread] = useState(unread);
  useEffect(() => setLiveUnread(unread), [unread]);
  useEffect(() => {
    const onUnreadChange = (event: Event) => {
      const delta = (event as CustomEvent<number>).detail;
      if (typeof delta === "number") {
        setLiveUnread((value) => Math.max(0, value + delta));
      }
    };
    window.addEventListener("admin:unread-change", onUnreadChange);
    return () => window.removeEventListener("admin:unread-change", onUnreadChange);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const current = [...groups.flatMap((g) => g.items)].find((x) => x.href !== "/admin" && pathname.startsWith(x.href)) ?? { href: "/admin", label: "Overview", icon: "⌂" };
  return (
    <div className="admin-shell">
      {open && <button className="admin-mobile-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="admin-brand">
          <span className="word">
            {siteName.toLowerCase()} / studio
          </span>
          <span className="subword">private workspace</span>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {groups.map((g) => <div key={g.label} className={`admin-nav-group admin-nav-group-${g.label.toLowerCase()}`}>
            <div className="admin-group">{g.label}</div>
            {g.items.map((item) => <Link
              key={item.href} href={item.href} className={`admin-link ${current.href === item.href ? "active" : ""}`}
              onClick={() => setOpen(false)}>
              <span className="icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="grow">
                {item.label}
              </span>
              {item.href === "/admin/inbox" && liveUnread > 0 && <span className="admin-count">
                {liveUnread}
              </span>}
            </Link>)}
          </div>)}
        </nav>
        <div className="admin-bottom">
          <Link className="admin-link" href="/" target="_blank">
            <span className="icon">↗</span>
            <span className="grow">View live site</span>
          </Link>
          <SignOut />
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-top-left">
            <button className="admin-menu-btn" aria-label="Open admin menu"
              onClick={() => setOpen(true)}>☰</button>
            <div className="crumb">
              <span>{siteName}</span>
              <span>/</span><strong>{current.label}</strong>
            </div>
          </div>
          <div className="admin-top-actions">
            <span className="pill"><span className="dot" />
              {liveUnread ? `${liveUnread} unread` : "Inbox clear"}
            </span>
            <Link href="/" target="_blank" className="btn admin-view-site">View site ↗</Link>
            <ThemeToggle />
          </div>
        </header>
        <section className="admin-canvas">{children}</section>
        <nav className="admin-mobile-bar"
          aria-label="Quick admin navigation">
          {["/admin", "/admin/inbox", "/admin/projects", "/admin/writing", "/admin/settings"].map((href) => {
            const item = groups.flatMap((g) => g.items).find((x) => x.href === href)!; return <Link key={href} href={href} aria-current={current.href === href ? "page" : undefined} className={current.href === href ? "on" : ""}><span aria-hidden>{item.icon}</span>
              <small>{item.label}</small>{href === "/admin/inbox" && liveUnread > 0 && <b>{liveUnread}</b>}</Link>;
          })}</nav>
      </div>
    </div>
  );
}
