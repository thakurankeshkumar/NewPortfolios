import { requireSection, lines } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resume" };
const Bul = ({ t }: { t: string }) => <ul className="bul">{lines(t).map((x, i) => <li key={i}>{x}</li>)}</ul>;

export default async function Resume() {
  const s = await requireSection("resume");
  const r = s.resume, so = s.socials;
  return <main className="resume-page">
    <header className="wrap resume-hero"><div><p className="kicker">01 / Resume</p><h1 className="serif">{s.siteName}</h1>{r.role && <p className="lead" style={{ margin: "8px 0 12px" }}>{r.role}</p>}<p className="mono links">{[so.email && so.email, so.github && so.github.replace(/^https?:\/\//, ""), so.linkedin && so.linkedin.replace(/^https?:\/\//, "")].filter(Boolean).join(" · ")}</p></div>{r.pdfUrl && <p className="noprint resume-download"><a className="btn p" href="/resume/download">Download PDF ↗</a>{r.updatedAt && <span className="mono">Updated {r.updatedAt}</span>}</p>}</header>
    <div className="wrap resume-body">{r.education.length > 0 && <section><h2 className="serif sech">Education</h2>{r.education.map((e, i) => <div className="resume-entry" key={i}><div><strong>{e.school}</strong><div>{e.degree}</div>{e.notes && <p className="muted">{e.notes}</p>}</div><span className="mono">{e.period}</span></div>)}</section>}{r.projects.length > 0 && <section className="resume-projects"><h2 className="serif sech">Projects</h2><div className="resume-project-list">{r.projects.map((p, i) => <article className="resume-project-card" key={i}><div className="resume-project-index mono">0{i + 1}</div><div><strong>{p.link ? <a href={p.link}>{p.title} ↗</a> : p.title}</strong>{p.stack && <div className="mono resume-project-stack">{p.stack}</div>}<Bul t={p.bullets} /></div></article>)}</div></section>}{r.experience.length > 0 && <section><h2 className="serif sech">Experience</h2>{r.experience.map((e, i) => <div className="resume-entry" key={i}><div><strong>{e.role}</strong>, {e.org}<Bul t={e.bullets} /></div><span className="mono">{e.period}</span></div>)}</section>}{r.skills.length > 0 && <section><h2 className="serif sech">Skills</h2><dl className="resume-skills">{r.skills.map((g, i) => <div key={i}><dt className="mono">{g.label}</dt><dd>{g.items}</dd></div>)}</dl></section>}{r.achievements.trim() && <section className="resume-achievements"><h2 className="serif sech">Achievements</h2><div className="achievement-card"><span className="achievement-mark">✦</span><Bul t={r.achievements} /></div></section>}</div>
  </main>;
}
