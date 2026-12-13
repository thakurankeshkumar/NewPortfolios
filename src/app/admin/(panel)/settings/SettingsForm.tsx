"use client";
import { useState } from "react";
import { Area, Check, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import type { SiteSettings } from "@/lib/settings";

type S = { siteName: string; seo: SiteSettings["seo"]; socials: SiteSettings["socials"]; sections: SiteSettings["sections"]; maintenance: SiteSettings["maintenance"]; contact: SiteSettings["contact"] };
const SECT: [string, string, string][] = [["resume", "Resume", "the nav link, the Resume page and its link on Home"], ["services", "Services", "the nav link, the Services page and the Home block"], ["writing", "Writing", "the nav link, all posts and the Home block"], ["content", "Content", "the nav link and the Content page"]];

export default function SettingsForm({ initial }: { initial: S }) {
  const { v, set, setRaw, bar, node } = useSettingsForm<S>(initial);
  const [confirm, setConfirm] = useState<null | { key: string; text: string }>(null);
  return (
    <div className="apage form settings-studio">
      <PageHead title="Settings" hint="Control how your portfolio appears, behaves, and receives enquiries.">{bar}</PageHead>
      <div className="settings-hero">
        <span className="kicker">CONTROL ROOM</span>
        <strong>Keep the public experience intentional.</strong>
        <span className="muted">Changes are saved together so you can review the whole site before publishing them.</span>
      </div>
      <section className="settings-section">
        <div className="settings-section-head"><div>
          <span className="kicker">IDENTITY & SEARCH</span>
          <h2 className="serif">Site presence</h2>
          <p className="muted">The name and description visitors see across the public site and search previews.</p>
        </div>
          <span className="section-index">01</span>
        </div>
        <Text label="Site name" value={v.siteName} onChange={(x) => setRaw({ siteName: x })} />
        <Area label="Default description for search results" rows={2} value={v.seo.description} onChange={(x) => set("seo", { description: x })} />
      </section>
      <section className="settings-section">
        <div className="settings-section-head">
          <div>
            <span className="kicker">CONTACT GRAPH</span>
            <h2 className="serif">Contact and socials</h2>
            <p className="muted">These links power your contact details and social destinations.</p>
          </div><span className="section-index">02</span>
        </div><div className="two">
          <Text label="Public email" type="email" value={v.socials.email} onChange={(x) => set("socials", { email: x })} />
          <Text label="GitHub URL" value={v.socials.github} placeholder="https://" onChange={(x) => set("socials", { github: x })} />
        </div>
        <div className="two">
          <Text label="LinkedIn URL" value={v.socials.linkedin} placeholder="https://" onChange={(x) => set("socials", { linkedin: x })} />
          <Text label="X URL" value={v.socials.x} placeholder="https://" onChange={(x) => set("socials", { x })} /></div>
      </section>
      <section className="settings-section">
        <div className="settings-section-head">
          <div>
            <span className="kicker">NAVIGATION</span>
            <h2 className="serif">Visible pages</h2>
            <p className="muted">Hidden pages disappear from navigation and return a 404 at their address.</p>
          </div>
          <span className="section-index">03</span>
        </div>
        <div className="settings-page-grid">{SECT.map(([k, label, what]) => <div className={`settings-page-card ${v.sections[k] !== false ? "is-on" : ""}`} key={k}><div>
          <strong>{label}</strong>
          <span>{what}</span>
        </div>
          <Check label={v.sections[k] !== false ? "Visible" : "Hidden"} checked={v.sections[k] !== false} onChange={(x) => (x ? set("sections", { [k]: true }) : setConfirm({ key: k, text: `Hiding ${label} removes ${what}.` }))} />
        </div>
        )}</div>{confirm && <div className="settings-warning">
          <span>{confirm.text}</span>
          <div className="acts">
            <button type="button" className="btn d" onClick={() => { set("sections", { [confirm.key]: false }); setConfirm(null); }}>Hide it</button>
            <button type="button" className="btn" onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </div>}
      </section>
      <section className="settings-section settings-section-split">
        <div className="settings-section-head"><div>
          <span className="kicker">INBOX</span>
          <h2 className="serif">Contact intake</h2>
          <p className="muted">Pause new enquiries without affecting admin access.</p>
        </div>
          <span className="section-index">04</span>
        </div><div className="settings-toggle-card">
          <Check label="Allow visitors to send new messages" checked={v.contact.receivingEnabled} onChange={(x) => set("contact", { receivingEnabled: x })} />
          <p className="muted">The secure admin access code continues to work, including during maintenance mode.</p>
        </div>
      </section>
      <section className="settings-section settings-maintenance">
        <div className="settings-section-head">
          <div>
            <span className="kicker">PUBLIC AVAILABILITY</span>
            <h2 className="serif">Maintenance mode</h2>
            <p className="muted">Temporarily replace the public site with a clear holding page while you work.</p>
          </div>
          <div className="settings-section-actions">
            <span className="section-index">05</span>
          </div>
        </div>
        <div className="settings-toggle-card">
          <Check label="Turn on maintenance mode" checked={v.maintenance.enabled} onChange={(x) => set("maintenance", { enabled: x })} />
          <Text label="Message visitors see" value={v.maintenance.message} onChange={(x) => set("maintenance", { message: x })} hint="The admin stays available while this is on. Remember to save." />
        </div>
      </section>
      <section className="settings-section settings-backup">
        <div>
          <span className="kicker">DATA SAFETY</span>
          <h2 className="serif">Backup</h2>
          <p className="muted">Download settings, projects, posts, and media records as one JSON file.</p>
        </div><a className="btn" href="/api/admin/export" download>Export everything ↗</a>
      </section>
      {node}
    </div>
  );
}
