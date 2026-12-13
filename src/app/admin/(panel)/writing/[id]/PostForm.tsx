"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import MediaLibrary from "@/components/MediaLibrary";
import RichEditor from "@/components/RichEditor";
import { Text, Area } from "@/components/admin-ui";
import { optimize } from "@/lib/img";
import { useToast } from "@/components/useToast";

export interface PState { id: string; title: string; slug: string; excerpt: string; tags: string; status: "draft" | "published"; bodyHtml: string; cover: { id: string; url: string; alt: string } | null }

export default function PostForm({ initial }: { initial: PState }) {
  const [f, setF] = useState(initial);
  const [slug0] = useState(initial.slug);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pick, setPick] = useState(false);
  const { say, node } = useToast();
  const set = <K extends keyof PState>(k: K, v: PState[K]) => { setF((p) => ({ ...p, [k]: v })); setDirty(true); };
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  async function save(status: PState["status"] = f.status, ok = "Saved") {
    setSaving(true);
    try {
      const d = await (await fetch(`/api/admin/posts/${f.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: f.title.trim() || "Untitled post",
          slug: f.slug.trim(),
          excerpt: f.excerpt,
          tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
          status,
          coverMedia: f.cover?.id ?? null,
          bodyHtml: f.bodyHtml
        }),
      })).json().catch(() => ({}));
      if (!d.ok) say(d.error ?? "Couldn't save the post. Your changes are still here. Try again.", true);
      else { setF((p) => ({ ...p, status })); setDirty(false); say(ok); }
    } catch {
      say("Couldn't reach the server. Your changes are still here. Try again.", true);
    }
    setSaving(false);
  }
  const missing = [!f.excerpt.trim() && "an excerpt", !f.bodyHtml.replace(/<[^>]*>/g, "").trim() && "some body text"].filter(Boolean) as string[];

  return (
    <div className="apage form post-editor">
      <div className="ahead">
        <div>
          <Link href="/admin/writing" className="mono">Back to posts</Link>
          <h1 className="serif" style={{ fontSize: 30 }}>{f.title || "Untitled post"}</h1>
        </div>
        <div className="acts">
          {
            dirty && <span className="mono">Unsaved changes</span>
          }
          {
            f.status === "published" && <Link className="btn" href={`/writing/${slug0}`} target="_blank">View live</Link>
          }
          <button type="button" className="btn" disabled={saving || !dirty} onClick={() => save()}>{saving ? "Saving…" : "Save changes"}</button>
          {
            f.status === "draft" ? <button type="button" className="btn p" disabled={saving || missing.length > 0} onClick={() => save("published", "Published")}>Publish</button> : <button type="button" className="btn" disabled={saving} onClick={() => save("draft", "Unpublished")}>Unpublish</button>
          }
        </div>
      </div>
      {
        f.status === "draft" && <div className="banner">{missing.length ? `To publish, add ${missing.join(" and ")}.` : "Everything required is filled in. You can publish."}</div>}
      <Text label="Title" value={f.title} onChange={(x) => set("title", x)} maxLength={140} />
      <Text label="URL slug" value={f.slug} onChange={(x) => set("slug", x)} hint={f.status === "published" && f.slug !== slug0 ? "This post is live. Changing the slug breaks existing links." : undefined} />
      <Area label="Excerpt (shown in lists and search results)" rows={2} value={f.excerpt} onChange={(x) => set("excerpt", x)} />
      <Text label="Tags (comma-separated)" value={f.tags} onChange={(x) => set("tags", x)} />
      <div className="field">
        <label>Cover image (optional)</label>
        <div className="acts">
          {f.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img className="thumb" src={optimize(f.cover.url, 300)} alt={f.cover.alt} />}
          <button className="btn" onClick={() => setPick(true)}>{f.cover ? "Change" : "Choose image"}</button>
          {f.cover && <button className="btn" onClick={() => set("cover", null)}>Remove</button>}
        </div>
      </div>
      <div className="field">
        <label>Body</label>
        <RichEditor value={f.bodyHtml} onChange={(h) => set("bodyHtml", h)} /></div>
      {pick && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose a cover image">
          <div className="modalin">
            <MediaLibrary mode="pick" onClose={() => setPick(false)} onPick={(it) => { set("cover", { id: it[0].id, url: it[0].url, alt: it[0].alt }); setPick(false); }} /></div>
        </div>
      )}
      {node}
    </div>
  );
}
