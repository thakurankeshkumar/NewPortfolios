import Link from "next/link";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "About" };
const P = ({ t }: { t: string }) => <>{t.split(/\n{2,}/).filter(Boolean).map((x, i) => <p key={i}>{x}</p>)}</>;

export default async function About() {
  const { about: a, sections } = await getSettings();
  return (
    <main className="about-page">
      <section className="wrap about-hero">
        <p className="kicker">01 / About</p><h1 className="serif">{a.intro || "About me"}</h1>
        <div className="about-hero-note"><span className="mono">THE SHORT VERSION</span><p>Curious about systems, thoughtful about details, and always looking for the useful version of an idea.</p></div>
      </section>
      {a.story.trim() && <section className="wrap about-story"><p className="kicker">02 / The story</p><div className="prose"><P t={a.story} /></div></section>}
      {a.timeline.length > 0 && (
        <section className="wrap about-block about-timeline"><h2 className="serif sech">Timeline</h2>
          <ol className="tl">{a.timeline.map((t, i) => <li key={i}><span className="timeline-year mono">{t.year}</span><div className="timeline-card"><span className="timeline-index mono">{String(i + 1).padStart(2, "0")}</span><strong>{t.title}</strong>{t.text && <p className="muted">{t.text}</p>}</div></li>)}</ol>
        </section>
      )}
      {a.stack.length > 0 && (
        <section className="wrap about-block"><h2 className="serif sech">What I work with</h2>
          <dl className="stack about-stack-cards">{a.stack.map((g, i) => <div key={i}><dt className="mono">{g.label}</dt><dd>{g.items}</dd><span className="stack-card-arrow">↗</span></div>)}</dl>
          {a.learning && <p className="muted" style={{ marginTop: 12 }}>Currently learning: {a.learning}</p>}
        </section>
      )}
      {a.beyond.trim() && <section className="wrap about-block about-beyond"><h2 className="serif sech">Beyond code</h2><div className="prose"><P t={a.beyond} />{sections.content !== false && <p><Link href="/content" className="acc">See my content →</Link></p>}</div></section>}
      <section className="wrap about-cta"><h2 className="serif sech">Want to work together<br />or just say hi?</h2><div className="cta"><Link href="/contact" className="btn p">Get in touch</Link>{sections.resume !== false && <Link href="/resume" className="mono">Resume ↗</Link>}</div></section>
    </main>
  );
}
