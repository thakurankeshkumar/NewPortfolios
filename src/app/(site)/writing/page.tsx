import Link from "next/link";
import { requireSection } from "@/lib/settings";
import { getPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Writing" };
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function Writing({ searchParams }: { searchParams: { tag?: string } }) {
  await requireSection("writing");
  const all = await getPosts();
  const tags = Array.from(new Set(all.flatMap((p) => p.tags)));
  const posts = searchParams.tag ? all.filter((p) => p.tags.includes(searchParams.tag!)) : all;
  return <main className="writing-page">
    <section className="wrap writing-hero"><div><p className="kicker">01 / Writing</p><h1 className="serif">Notes from<br /><em>the build.</em></h1></div><p>Short essays about engineering decisions, product details, and the messy middle between an idea and something people can use.</p></section>
    <section className="wrap writing-list">{tags.length > 0 && <p className="chips"><Link href="/writing" className={`chip ${!searchParams.tag ? "on" : ""}`}>All</Link>{tags.map((t) => <Link key={t} href={`/writing?tag=${encodeURIComponent(t)}`} className={`chip ${searchParams.tag === t ? "on" : ""}`}>{t}</Link>)}</p>}
      {posts.length === 0 ? <p className="muted">Nothing here yet.</p> : <ul className="writing-grid">{posts.map((p, i) => <li key={p.slug}><span className="mono">0{String(i + 1).padStart(2, "0")} / {fmt(p.publishedAt)}</span><Link href={`/writing/${p.slug}`} className="serif ptitle">{p.title}</Link><p className="muted">{p.excerpt}</p><span className="writing-read mono">{p.readingTime} min read ↗</span></li>)}</ul>}
    </section>
  </main>;
}
