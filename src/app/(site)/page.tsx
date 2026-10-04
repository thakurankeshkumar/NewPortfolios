import Link from "next/link";
import LocalTime from "@/components/LocalTime";
import Reveal from "@/components/Reveal";
import { getSettings } from "@/lib/settings";
import { getPublished } from "@/lib/projects";
import { getPosts } from "@/lib/posts";
import ProjectShowcase from "@/components/ProjectShowcase";

export const dynamic = "force-dynamic";
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function Home() {
  const [s, projects, posts] = await Promise.all([getSettings(), getPublished(), getPosts(3)]);
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const services = s.services.items.filter((i) => i.active).slice(0, 4);
  const visibleContent = s.content.items.filter((i) => i.visible).slice(0, 3);
  const stackGroups = [...(s.about.stack.length ? s.about.stack : s.resume.skills)].slice(0, 5);
  const h = s.home;

  return (
    <main className="public-home">
      <Reveal>
        <section className="wrap home-hero-new">
          <div className="home-hero-copy">
            <p className="mono home-eyebrow"><span className="dot" /> SOFTWARE ENGINEER <span>/</span> BUILDER <span>/</span> CREATOR</p>
            <h1>Building useful software for the <em>real world.</em></h1>
            <p className="home-hero-intro">{s.hero.intro}</p>
            <div className="home-hero-actions">
              <Link href="/work" className="btn p">View my work <span>↗</span></Link>
              <Link href="/contact" className="btn">Let's work together <span>↗</span></Link>
            </div>
            <p className="home-availability"><span className="dot" /> {s.hero.status} <span className="home-location">· {s.hero.location} · <LocalTime /></span></p>
          </div>
          <div className="engineering-visual" aria-label="A simplified product engineering workspace">
            <div className="visual-window">
              <div className="visual-window-bar"><span /><span /><span /><b>system / build</b></div>
              <div className="visual-code">
                <p><i>01</i> <strong>const</strong> product = <mark>"useful"</mark>;</p>
                <p><i>02</i> <strong>await</strong> product.ship();</p>
                <p><i>03</i> <strong>return</strong> <mark>finished</mark>;</p>
              </div>
              <div className="visual-status"><span className="dot" /> deployed <b>99.9%</b></div>
            </div>
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="home-proof">
          <div className="wrap home-proof-grid">
            <div><strong>{String(featured.length).padStart(2, "0")}+</strong><span>Featured projects</span></div>
            <div><strong>{String(services.length).padStart(2, "0")}+</strong><span>Active services</span></div>
            <div><strong>Full-stack</strong><span>Development</span></div>
            <div><strong>AI + backend</strong><span>Focused</span></div>
          </div>
        </section>
      </Reveal>

      {h.blocks.work && featured.length > 0 && <Reveal>
        <section className="wrap home-section-new">
          <div className="home-section-heading">
            <div><p className="kicker">01 / Selected work</p><h2>Products, systems and experiments.</h2></div>
            <p>Real projects with the messy middle included: APIs, data, integrations, bugs, and the details that make software feel finished.</p>
          </div>
          <ProjectShowcase projects={featured} />
          <Link href="/work" className="acc home-more">Explore all work <span>↗</span></Link>
        </section>
      </Reveal>}

      <Reveal>
        <section className="home-approach">
          <div className="wrap home-section-new">
            <div className="home-section-heading">
              <div><p className="kicker">02 / How I build</p><h2>Good engineering starts before the code.</h2></div>
              <p>I care about the problem, the boundaries, and the last ten percent that turns a working feature into a reliable product.</p>
            </div>
            <div className="approach-grid">
              {[
                ["01", "Understand", "Start with the problem, users and constraints."],
                ["02", "Architect", "Design APIs, data models and system boundaries before adding complexity."],
                ["03", "Build", "Turn the architecture into reliable, maintainable software."],
                ["04", "Refine", "Care about the details that make a product feel finished."],
              ].map(([n, title, text]) => <div className="approach-item" key={n}><span className="mono">{n}</span><h3>{title}</h3><p>{text}</p></div>)}
            </div>
          </div>
        </section>
      </Reveal>

      {stackGroups.length > 0 && <Reveal>
        <section className="wrap home-section-new stack-section-new">
          <div className="home-section-heading">
            <div><p className="kicker">03 / Toolkit</p><h2>Tools I use to make things real.</h2></div>
          </div>
          <div className="stack-grid-new">{stackGroups.map((group) => <div key={group.label}><span className="mono">{group.label}</span><p>{group.items}</p></div>)}</div>
        </section>
      </Reveal>}

      {h.blocks.about && h.aboutShort.trim() && <Reveal>
        <section className="home-about-new">
          <div className="wrap home-about-grid">
            <p className="kicker">04 / A little about me</p>
            <div><p className="home-about-lead">{h.aboutShort}</p><Link href="/about" className="acc">More about my path <span>↗</span></Link></div>
          </div>
        </section>
      </Reveal>}

      {(posts.length > 0 || visibleContent.length > 0) && <Reveal>
        <section className="wrap home-section-new journal-section-new">
          <div className="home-section-heading"><div><p className="kicker">05 / Writing & content</p><h2>Notes from the build.</h2></div><p>A developer journal for things I am making, learning and sharing.</p></div>
          <div className="journal-grid-new">
            {posts.slice(0, 2).map((p) => <Link href={`/writing/${p.slug}`} key={p.slug}><span className="mono">BUILD · {fmt(p.publishedAt)}</span><h3>{p.title}</h3><p>{p.excerpt}</p><b>Read note ↗</b></Link>)}
            {visibleContent.slice(0, 1).map((item) => <a href={item.url} target="_blank" rel="noopener noreferrer" key={item.title}><span className="mono">{item.platform.toUpperCase()} · SHARE</span><h3>{item.title}</h3><p>{item.note}</p><b>Open content ↗</b></a>)}
          </div>
        </section>
      </Reveal>}

      {h.blocks.services && services.length > 0 && <Reveal>
        <section className="wrap home-section-new services-section-new">
          <div className="home-section-heading"><div><p className="kicker">06 / What I can help with</p><h2>Useful software, clear finish lines.</h2></div></div>
          <div className="services-grid-new">{services.map((service, i) => <Link href="/services" key={service.title}><span className="mono">0{i + 1}</span><div><h3>{service.title}</h3><p>{service.promise}</p></div><b>↗</b></Link>)}</div>
        </section>
      </Reveal>}

      {h.blocks.cta && <Reveal>
        <section className="wrap home-cta-new">
          <div><p className="kicker">Have an idea worth building?</p><h2>Let's turn it into something real.</h2><p>{h.replyTime}</p></div>
          <div className="home-cta-actions"><Link href="/contact" className="btn p">Start a conversation <span>↗</span></Link>{s.socials.github && <a href={s.socials.github} target="_blank" rel="noopener noreferrer" className="btn">View GitHub <span>↗</span></a>}</div>
        </section>
      </Reveal>}
    </main>
  );
}
