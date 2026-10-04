import Link from "next/link";
import WorkRow from "@/components/WorkRow";
import { getPublished } from "@/lib/projects";

export const dynamic="force-dynamic";
export const metadata={title:"Work"};
export default async function Work(){
  const list=await getPublished();
  return <main className="work-page">
    <section className="wrap work-intro">
      <div><p className="kicker">01 / Selected work</p><h1 className="serif">Things I’ve built<br /><em>for real people.</em></h1></div>
      <div className="work-intro-side"><p>Projects are shown as case studies because the useful part isn’t the screenshot. It’s the problem, the decisions, the bugs, and what actually shipped.</p><span className="mono">{String(list.length).padStart(2,"0")} published projects</span></div>
    </section>
    <section className="wrap work-list">{list.length===0?<div className="banner">No projects are published yet. Check back soon.</div>:list.map((p,i)=><WorkRow key={p.slug} p={p} flip={i%2===1}/>)}</section>
    <section className="wrap work-end"><p className="kicker">Have a project in mind?</p><Link href="/contact" className="acc">Start a conversation <span>↗</span></Link></section>
  </main>
}
