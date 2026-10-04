import Link from "next/link";
import { requireSection, lines } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Services" };
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default async function Services() {
  const s = await requireSection("services");
  const v = s.services, items = v.items.filter((i) => i.active);
  if (!items.length) return <main className="wrap page"><h1 className="serif big">Services</h1><p className="muted" style={{ marginTop: 12 }}>Nothing listed right now. You can still <Link className="acc" href="/contact">write to me</Link>.</p></main>;
  return <main className="services-page">
    <section className="wrap services-hero"><div><p className="kicker">01 / Services</p><h1 className="serif">From rough idea<br /><em>to reliable product.</em></h1></div><p>{v.intro || "Focused engineering support for products that need thoughtful execution, not just more code."}</p></section>
    <section className="wrap services-list">{items.map((i, index) => <article className="service-card" key={i.title}>
      <div className="service-card-head"><span className="mono">0{index + 1}</span><h2 className="serif">{i.title}</h2><span className="service-arrow">↗</span></div>
      <div className="service-card-body"><p className="muted">{i.promise}</p>{lines(i.bullets).length > 0 && <ul className="bul">{lines(i.bullets).map((b, k) => <li key={k}>{b}</li>)}</ul>}
        <p className="mono">{[i.timeline && `Typical timeline: ${i.timeline}`, v.showPrices ? (i.price ? `from ${i.price}` : "") : "Get a quote"].filter(Boolean).join(" · ")}</p>
        <Link className="btn" style={{ marginTop: 12 }} href={`/contact?type=freelance&service=${encodeURIComponent(slug(i.title))}`}>Discuss this</Link></div>
    </article>)}</section>
    {v.steps.length > 0 && <section className="wrap service-block"><h2 className="serif sech">How I work</h2><ol className="steps">{v.steps.map((t, i) => <li key={i}><span className="mono">0{i + 1}</span><strong>{t.title}</strong><p className="muted">{t.text}</p></li>)}</ol></section>}
    {v.faqs.length > 0 && <section className="wrap service-block service-faq"><h2 className="serif sech">Questions</h2><div className="faq-list">{v.faqs.map((f, i) => <details className="faq-item" key={i}><summary><span className="mono">0{i + 1}</span><strong>{f.q}</strong><b>+</b></summary><p>{f.a}</p></details>)}</div></section>}
    <section className="wrap service-cta"><h2 className="serif">Have something worth building?</h2><Link href="/contact?type=freelance" className="btn p">Start a project ↗</Link></section>
  </main>;
}
