"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavLink = { href: string; label: string };

export default function SiteHeader({ siteName, links }: { siteName: string; links: NavLink[] }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 24) setHidden(false);
      else if (y > last + 8) { setHidden(true); setOpen(false); }
      else if (y < last - 8) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("mobile-nav-open", open);
    return () => document.body.classList.remove("mobile-nav-open");
  }, [open]);

  return (
    <header className={`nav ${hidden && !open ? "nav-hidden" : ""}`}>
      <div className="wrap navin">
        <Link href="/" className="logo" onClick={() => setOpen(false)}>{siteName.toLowerCase()}</Link>
        {open && <button className="site-mobile-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
        <nav className={`site-nav ${open ? "open" : ""}`} aria-label="Main navigation">
          {links.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={pathname === n.href || (n.href !== "/" && pathname.startsWith(n.href + "/")) ? "active" : ""}
              onClick={() => setOpen(false)}
            >{n.label}</Link>
          ))}
          <Link href="/contact" className="btn nav-mobile-contact" onClick={() => setOpen(false)}>Contact ↗</Link>
        </nav>
        <div className="nav-actions">
          <Link href="/contact" className="btn nav-contact">Contact ↗</Link>
          <button type="button" className="nav-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "×" : "☰"}</button>
        </div>
      </div>
    </header>
  );
}
