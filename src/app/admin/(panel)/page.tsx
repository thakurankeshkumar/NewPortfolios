import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Message, Post, Project, Settings } from "@/models";

export const dynamic = "force-dynamic";

export default async function Overview() {
  await db();
  const [s, unread, latest, pubP, draftP, pubW, draftW, feat, dl, mediaCount] = await Promise.all([
    getSettings(), Message.countDocuments({ deletedAt:null,isRead:false,isArchived:false }),
    Message.find({ deletedAt:null,isArchived:false }).sort({createdAt:-1}).limit(4).lean(),
    Project.countDocuments({status:"published"}), Project.countDocuments({status:"draft"}),
    Post.countDocuments({status:"published"}), Post.countDocuments({status:"draft"}),
    Project.countDocuments({featured:true}), Settings.findOne({key:"main"}).select("resumeDownloads").lean<{resumeDownloads?:number}>(),
    (await import("@/models")).Media.countDocuments({}),
  ]);
  const todo:[string,string,string][] = [
    ...(feat===0 ? [["Add featured work","Your Home page has no featured project.","/admin/projects"] as [string,string,string]] : []),
    ...(!s.resume.pdfUrl ? [["Add resume PDF","The web resume is ready, but there is no download PDF yet.","/admin/resume"] as [string,string,string]] : []),
    ...(!s.about.story.trim() ? [["Finish your story","Your About page still needs the main story.","/admin/about"] as [string,string,string]] : []),
    ...(!s.services.items.length && s.sections.services!==false ? [["Add a service","Services is enabled but has no published offering.","/admin/services"] as [string,string,string]] : []),
    ...(s.maintenance.enabled ? [["Turn off maintenance","Visitors are currently seeing the maintenance screen.","/admin/settings"] as [string,string,string]] : []),
  ];
  return <div className="apage dashboard-page">
    <div className="dashboard-hero"><div><p className="mono dashboard-eyebrow">STUDIO / OVERVIEW</p><h1>Good morning, <em>Ankesh.</em></h1><p>One place to keep the portfolio current, useful and ready to share.</p></div><div className="dashboard-actions"><Link className="btn" href="/admin/inbox">Open inbox</Link><Link className="btn p" href="/admin/projects">New project <span>↗</span></Link></div></div>
    <div className={`site-status ${s.maintenance.enabled ? "paused" : ""}`}><div><span className="pill"><span className="dot"/> {s.maintenance.enabled ? "Maintenance mode" : "Live site"}</span><p>{s.maintenance.enabled ? s.maintenance.message : "Public pages are available. Changes save from the Studio without redeploying."}</p></div><Link className="btn" href="/" target="_blank">Preview site ↗</Link></div>
    <div className="stats">
      <div><span className="mono">Unread inbox</span><b>{unread}</b><span className="delta">Needs attention</span></div>
      <div><span className="mono">Published work</span><b>{pubP}</b><span className="delta">{draftP} draft</span></div>
      <div><span className="mono">Published writing</span><b>{pubW}</b><span className="delta">{draftW} draft</span></div>
      <div><span className="mono">Media library</span><b>{mediaCount}</b><span className="delta">Resume downloads: {dl?.resumeDownloads ?? 0}</span></div>
    </div>
    <div className="admin-grid-2">
      <section className="admin-card"><div className="admin-card-head"><div><div className="admin-card-title">Needs a hand</div><p className="muted" style={{marginTop:4}}>Small things that make the site launch-ready.</p></div><span className="mono">{todo.length} items</span></div>{todo.length===0?<div className="banner ok">Everything looks healthy. Nice.</div>:<div>{todo.map(([t,d,h])=><div className="todo-row" key={t}><span className="todo-dot"/><div style={{flex:1}}><Link href={h}><strong>{t}</strong></Link><p className="muted" style={{fontSize:12}}>{d}</p></div><span>→</span></div>)}</div>}</section>
      <section className="admin-card quick-actions"><div className="admin-card-head"><div><div className="admin-card-title">Quick actions</div><p className="muted" style={{marginTop:4}}>Jump directly to the parts you update most.</p></div><span className="mono">SHORTCUTS</span></div><div className="quick-action-grid"><Link href="/admin/home"><span>01</span><strong>Edit Home</strong><b>↗</b></Link><Link href="/admin/about"><span>02</span><strong>Edit About</strong><b>↗</b></Link><Link href="/admin/resume"><span>03</span><strong>Update Resume</strong><b>↗</b></Link><Link href="/admin/media"><span>04</span><strong>Manage media</strong><b>↗</b></Link><Link href="/admin/settings"><span>05</span><strong>Site settings</strong><b>↗</b></Link></div></section>
    </div>
    <div className="admin-grid-2" style={{marginTop:18}}>
      <section className="admin-card"><div className="admin-card-head"><div className="admin-card-title">Latest inbox</div><Link className="mono" href="/admin/inbox">Open inbox →</Link></div>{latest.length===0?<p className="muted">No messages yet. Your contact form submissions will appear here.</p>:<ul className="admin-list">{latest.map((m)=><li key={String(m._id)}><Link href="/admin/inbox"><strong>{m.name}</strong><br/><span className="muted">{String(m.body).slice(0,100)}</span></Link></li>)}</ul>}</section>
      <section className="admin-card"><div className="admin-card-head"><div className="admin-card-title">Publishing snapshot</div><span className="mono">right now</span></div><div className="two"><div><span className="mono">Featured projects</span><p style={{fontSize:28,fontFamily:"var(--font-serif)",marginTop:4}}>{feat}/4</p></div><div><span className="mono">Sections hidden</span><p style={{fontSize:28,fontFamily:"var(--font-serif)",marginTop:4}}>{Object.values(s.sections).filter(v=>v===false).length}</p></div></div></section>
    </div>
  </div>;
}
