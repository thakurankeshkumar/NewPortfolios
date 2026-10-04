import { requireSection } from "@/lib/settings";
import { db } from "@/lib/db";
import { Media } from "@/models";
import { optimize } from "@/lib/img";

export const dynamic = "force-dynamic";
export const metadata = { title: "Content" };

export default async function Content() {
  const s = await requireSection("content");
  const items = s.content.items.filter((i) => i.visible);
  await db();
  const media = await Media.find({ _id: { $in: items.map((i) => i.thumbId).filter((x) => /^[a-f\d]{24}$/i.test(x)) } }).lean<{ _id: unknown; url: string; alt: string }[]>();
  const by = new Map(media.map((m) => [String(m._id), m]));
  return (
    <main className="content-page">
      <section className="wrap content-hero"><div><p className="kicker">01 / Content</p><h1 className="serif">Short ideas.<br /><em>Useful context.</em></h1></div><div><p>{s.content.intro || "A collection of videos, short-form experiments and practical notes from the build."}</p><span className="mono">{String(items.length).padStart(2, "0")} published pieces</span></div></section>
      {items.length === 0 ? <p className="muted">Nothing here yet.</p> : (
        <div className="wrap content-grid">{items.map((i, k) => {
          const m = by.get(i.thumbId);
          return (
            <a key={k} className={`content-card content-${i.kind || "video"}`} href={i.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="content-card-media">{m ? <img src={optimize(m.url, 800)} alt={m.alt || i.title} loading="lazy" /> : <span className="ph" />}<span className="content-kind mono">{(i.kind || "video").toUpperCase()}</span>{i.duration && <span className="content-duration mono">{i.duration}</span>}<span className="content-play">↗</span></div>
              <div className="content-card-body"><p className="mono">{[i.platform, i.date].filter(Boolean).join(" · ")}</p><strong>{i.title}</strong>{i.note && <p className="muted">{i.note}</p>}<span className="content-open">Open piece <b>↗</b></span></div>
            </a>
          );
        })}</div>
      )}
    </main>
  );
}
