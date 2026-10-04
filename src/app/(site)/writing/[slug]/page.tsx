import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/settings";
import { getPost } from "@/lib/posts";
import { optimize } from "@/lib/img";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getPost(params.slug);
  return { title: p?.title ?? "Post", description: p?.excerpt };
}

export default async function Post({ params }: { params: { slug: string } }) {
  await requireSection("writing");
  const p = await getPost(params.slug);
  if (!p) notFound();
  return (
    <main className="wrap page post">
      <p className="mono">{new Date(p.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {p.readingTime} min read</p>
      <h1 className="serif big">{p.title}</h1>
      {p.tags.length > 0 && <p className="chips">{p.tags.map((t) => <Link key={t} href={`/writing?tag=${encodeURIComponent(t)}`} className="chip">{t}</Link>)}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.coverUrl && <img className="cover" src={optimize(p.coverUrl, 1400)} alt={p.coverAlt} />}
      <article className="prose body" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} />
      <p style={{ marginTop: 40 }}><Link href="/writing" className="acc">← All posts</Link></p>
    </main>
  );
}
