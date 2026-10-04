import { getSettings } from "@/lib/settings";
import { getPosts } from "@/lib/posts";
import SiteHeader from "@/components/SiteHeader";
import ContactForm from "@/app/(site)/contact/ContactForm";
import Link from "next/link";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const posts = s.maintenance.enabled ? [] : await getPosts(1);
  const has = {
    services: s.services.items.some((i) => i.active),
    writing: posts.length > 0,
    content: s.content.items.some((i) => i.visible),
    resume: true,
  };

  const links = s.maintenance.enabled
    ? []
    : [
        { href: "/work", label: "Work" },
        { href: "/about", label: "About" },
        ...(s.sections.services !== false && has.services ? [{ href: "/services", label: "Services" }] : []),
        ...(s.sections.writing !== false && has.writing ? [{ href: "/writing", label: "Writing" }] : []),
        ...(s.sections.content !== false && has.content ? [{ href: "/content", label: "Content" }] : []),
        ...(s.sections.resume !== false ? [{ href: "/resume", label: "Resume" }] : []),
      ];

  const so = s.socials;
  const footer = (
    <footer className="foot">
      <div className="wrap footin mono">
        <span>{s.hero.status}</span>
        <div className="flinks">
          {so.email && <a href={`mailto:${so.email}`}>Email</a>}
          {so.github && <a href={so.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
          {so.linkedin && <a href={so.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          {so.x && <a href={so.x} target="_blank" rel="noopener noreferrer">X</a>}
          <Link href="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );

  return (
    <div className="site-frame">
      <SiteHeader siteName={s.siteName} links={links} />
      {s.maintenance.enabled ? (
        <main className="maintenance-main wrap">
          <Reveal>
            <div className="maintenance-grid">
              <section className="maintenance-note">
                <p className="kicker">03 / Temporary pause</p>
                <h1 className="serif">A better version is <em>on the way.</em></h1>
                <p className="message">{s.maintenance.message}</p>
                <div className="maintenance-badge"><span className="pill"><span className="dot" /> Site maintenance is on</span></div>
                <p className="muted maintenance-copy">
                  The public pages are temporarily paused, but you can still leave a message below. Admin access also remains available through the usual secure flow.
                </p>
              </section>
              <section className="form-panel maintenance-contact">
                <div className="maintenance-form-head">
                  <p className="mono">CONTACT / DIRECT LINE</p>
                  <h2 className="serif">Still need to reach me?</h2>
                  {!s.contact.receivingEnabled && <div className="banner" style={{ marginTop: 16 }}>Message receiving is currently paused. The secure admin access flow is still available.</div>}
                </div>
                <ContactForm acceptingMessages={s.contact.receivingEnabled} />
              </section>
            </div>
          </Reveal>
        </main>
      ) : (
        <div className="site-main motion-page">{children}</div>
      )}
      {footer}
    </div>
  );
}
