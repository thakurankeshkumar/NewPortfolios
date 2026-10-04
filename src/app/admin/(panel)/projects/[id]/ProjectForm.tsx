"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import MediaLibrary from "@/components/MediaLibrary";
import { MediaItem, optimize } from "@/lib/img";
import { useToast } from "@/components/useToast";

export interface Lite { id: string; url: string; alt: string }
export interface PState {
  id: string; title: string; slug: string; summary: string; type: string; year: number; status: "draft" | "published"; featured: boolean;
  liveUrl: string; githubUrl: string; role: string; timeline: string; stack: string; cover: Lite | null; gallery: Lite[];
  problem: string; built: string; howItWorks: string; challenges: string; result: string;
}
const lt = (m: MediaItem): Lite => ({ id: m.id, url: m.url, alt: m.alt });
const STORY: [keyof PState, string][] = [["problem", "The problem"], ["built", "What I built"], ["howItWorks", "How it works"], ["challenges", "Challenges and what I'd change"], ["result", "Result"]];

export default function ProjectForm({ initial }: { initial: PState }) {
  const [f, setF] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState<null | "cover" | "gallery">(null);
  const { say, node } = useToast();
  const set = <K extends keyof PState>(k: K, v: PState[K]) => { setF((p) => ({ ...p, [k]: v })); setDirty(true); };
  useEffect(() => {
    if (!picker) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPicker(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picker]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const missing = [!f.cover && "a cover image", !f.summary.trim() && "a one-line summary", !f.problem.trim() && "the problem section"].filter(Boolean) as string[];

  async function save(over: Partial<PState> = {}, ok = "Saved") {
    const m = { ...f, ...over };
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/projects/${f.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: m.title.trim() || "Untitled project", slug: m.slug.trim(), summary: m.summary, type: m.type, year: Number(m.year), status: m.status, featured: m.featured,
          liveUrl: m.liveUrl, githubUrl: m.githubUrl, role: m.role, timeline: m.timeline, stack: m.stack.split(",").map((s) => s.trim()).filter(Boolean),
          coverMedia: m.cover?.id ?? null, gallery: m.gallery.map((g) => g.id), problem: m.problem, built: m.built, howItWorks: m.howItWorks, challenges: m.challenges, result: m.result,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) say(d.error ?? "Couldn't save the project. Your changes are still here. Try again.", true);
      else { setF({ ...m, featured: !!d.featured }); setDirty(false); say(ok); }
    } catch {
      say("Couldn't reach the server. Your changes are still here. Try again.", true);
    }
    setSaving(false);
  }

  const txt = (k: "title" | "slug" | "summary" | "liveUrl" | "githubUrl" | "role" | "timeline" | "stack", label: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field"><label htmlFor={k}>{label}</label><input id={k} value={f[k]} onChange={(e) => set(k, e.target.value)} {...extra} /></div>
  );

  return (
    <div className="apage form project-editor">
      <div className="ahead project-editor-head">
        <div><Link href="/admin/projects" className="mono project-back">← Back to projects</Link><p className="kicker">PROJECT EDITOR</p><h1 className="serif">{f.title || "Untitled project"}</h1><p className="project-editor-meta">{f.status === "published" ? "Published case study" : "Draft case study"} <span>·</span> /{f.slug || "new-project"}</p></div>
        <div className="acts project-editor-actions">
          {dirty && <span className="mono">Unsaved changes</span>}
          {f.status === "published" && <Link className="btn" href={`/work/${initial.slug}`} target="_blank">View live</Link>}
          {dirty && <button type="button" className="btn" disabled={saving} onClick={() => { setF(initial); setDirty(false); }}>Discard</button>}
          <button type="button" className="btn" disabled={saving || !dirty} onClick={() => save()}>{saving ? "Saving…" : "Save changes"}</button>
          {f.status === "draft"
            ? <button type="button" className="btn p" disabled={saving || missing.length > 0} onClick={() => save({ status: "published" }, "Published")}>Publish</button>
            : <button type="button" className="btn" disabled={saving} onClick={() => save({ status: "draft", featured: false }, "Unpublished")}>Unpublish</button>}
        </div>
      </div>
      {f.status === "draft" && <div className={`banner project-readiness ${missing.length ? "" : "ready"}`}><strong>{missing.length ? "Almost ready to publish" : "Ready to publish"}</strong><span>{missing.length ? `Add ${missing.join(", ")}.` : "Everything required is filled in. You can publish."}</span></div>}

      <h2 className="serif sub">Basics</h2>
      {txt("title", "Title", { maxLength: 120 })}
      {txt("summary", "One-line summary (what problem it solves)", { maxLength: 200 })}
      {txt("slug", "URL slug")}
      <div className="two">
        <div className="field"><label htmlFor="type">Type</label><select id="type" value={f.type} onChange={(e) => set("type", e.target.value)}><option value="full-stack">Full-stack</option><option value="frontend">Frontend</option><option value="tool">Tool</option><option value="experiment">Experiment</option></select></div>
        <div className="field"><label htmlFor="year">Year</label><input id="year" type="number" value={f.year} onChange={(e) => set("year", Number(e.target.value))} /></div>
      </div>
      <div className="two">{txt("role", "Your role")}{txt("timeline", "Timeline")}</div>
      {txt("stack", "Stack (comma-separated)")}
      <div className="two">{txt("liveUrl", "Live site URL")}{txt("githubUrl", "Source code URL")}</div>
      <label className="chk"><input type="checkbox" checked={f.featured} disabled={f.status !== "published"} onChange={(e) => set("featured", e.target.checked)} /> Feature on Home{f.status !== "published" ? " (publish first)" : ""}</label>

      <h2 className="serif sub">Images</h2>
      <div className="field"><label>Cover image</label>
        {f.cover ? (
          <div className="acts">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="thumb" src={optimize(f.cover.url, 300)} alt={f.cover.alt} />
            <button className="btn" onClick={() => setPicker("cover")}>Change</button><button className="btn" onClick={() => set("cover", null)}>Remove</button>
          </div>
        ) : <div><button className="btn" onClick={() => setPicker("cover")}>Choose cover image</button></div>}
      </div>
      <div className="field"><label>Gallery</label>
        <div className="acts">
          {f.gallery.map((g) => (
            <span key={g.id} className="gi">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb" src={optimize(g.url, 200)} alt={g.alt} />
              <button className="btn" aria-label={`Remove ${g.alt}`} onClick={() => set("gallery", f.gallery.filter((x) => x.id !== g.id))}>Remove</button>
            </span>
          ))}
          <button className="btn" onClick={() => setPicker("gallery")}>Add images</button>
        </div>
      </div>

      <h2 className="serif sub">Case study</h2>
      <p className="muted" style={{ marginBottom: 12 }}>Leave a blank line to start a new paragraph. Empty sections don't appear on the site.</p>
      {STORY.map(([k, label]) => (
        <div className="field" key={k}><label htmlFor={k}>{label}</label><textarea id={k} rows={5} value={f[k] as string} onChange={(e) => set(k, e.target.value as never)} /></div>
      ))}

      {picker && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose images">
          <div className="modalin">
            <MediaLibrary mode="pick" multi={picker === "gallery"} onClose={() => setPicker(null)}
              onPick={(items) => {
                if (picker === "cover") set("cover", lt(items[0]));
                else set("gallery", [...f.gallery, ...items.filter((i) => !f.gallery.some((g) => g.id === i.id)).map(lt)].slice(0, 12));
                setPicker(null);
              }} />
          </div>
        </div>
      )}
      {node}
    </div>
  );
}
