"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MediaItem, optimize } from "@/lib/img";
import { useToast } from "./useToast";

const H = { "Content-Type": "application/json" };
const fmt = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
async function sha256(f: File) {
  const d = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
  return Array.from(new Uint8Array(d)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

function Detail({ item, onSave, onDelete }: {
  item: MediaItem;
  onSave: (alt: string, caption: string) => void; onDelete: () => void
}) {
  const [alt, setAlt] = useState(item.alt);
  const [cap, setCap] = useState(item.caption);
  const [ask, setAsk] = useState(false);
  return (
    <aside className="mdetail">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={optimize(item.url, 600)} alt={item.alt} />
      <p className="mono">{item.width}×{item.height} · {fmt(item.bytes)} · {item.folder}</p>
      <div className="field"><label htmlFor="alt">
        Alt text (required)
      </label>
        <input id="alt" value={alt} onChange={(e) => setAlt(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="cap">Caption</label>
        <input id="cap" value={cap} onChange={(e) => setCap(e.target.value)} />
      </div>
      <p style={{ marginBottom: 14 }}>
        {item.usedIn.length ? `Used in: ${item.usedIn.join(", ")}` : "Not used anywhere yet."}
      </p>
      <div className="acts">
        <button className="btn p" disabled={!alt.trim()} onClick={() => onSave(alt, cap)}>
          Save changes
        </button>
        {!ask ? <button className="btn d"
          onClick={() => setAsk(true)}>Delete</button> : <span className="delete-prompt">
          Delete this image for good?
          <button className="btn d" onClick={onDelete}>Delete image</button>
          <button className="btn" onClick={() => setAsk(false)}>Cancel</button>
        </span>}
      </div>
    </aside>
  );
}

export default function MediaLibrary({ mode, multi, onPick, onClose }: { mode: "manage" | "pick"; multi?: boolean; onPick?: (items: MediaItem[]) => void; onClose?: () => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [unused, setUnused] = useState(false);
  const [folder, setFolder] = useState("projects");
  const [busy, setBusy] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const { say, node } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const d = await (await fetch("/api/admin/media")).json();
      if (!d.ok) throw new Error(d.error);
      setItems(d.items);
    } catch (e) {
      say(e instanceof Error ? e.message : "Couldn't load your media library. Reload and try again.", true);
    }
    setLoading(false);
  }, [say]);
  useEffect(() => {
    load();
  }, [load]);

  async function upload(files: FileList | File[]) {
    for (const f of Array.from(files)) {
      if (!/^image\/(png|jpe?g|webp|gif|avif)$/.test(f.type)) {
        say(`${f.name} isn't a supported image. Use PNG, JPG, WebP, GIF or AVIF.`, true);
        continue;
      }
      if (f.size > 10 * 1024 * 1024) {
        say(`${f.name} is over 10 MB. Resize it and try again.`, true);
        continue;
      }
      setBusy((b) => b + 1);
      try {
        const hash = await sha256(f);
        const ex = await (await fetch(`/api/admin/media?hash=${hash}`)).json();
        if (ex.items?.length) {
          const it = ex.items[0] as MediaItem;
          say(`${f.name} is already in your library. Using the existing one.`);
          setItems((l) => (l.some((i) => i.id === it.id) ? l : [it, ...l]));
          if (mode === "pick") {
            setPicked((p) => (multi ? [...p, it.id] : [it.id]));
          }
          continue;
        }
        const s = await (await fetch("/api/admin/media/sign", { method: "POST", headers: H, body: JSON.stringify({ folder }) })).json();
        if (!s.ok) throw new Error(s.error);
        const fd = new FormData();
        fd.append("file", f);
        fd.append("api_key", s.apiKey);
        fd.append("timestamp", String(s.timestamp));
        fd.append("signature", s.signature);
        fd.append("folder", s.folder);
        const up = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, { method: "POST", body: fd });
        const u = await up.json().catch(() => ({}));
        if (!up.ok) throw new Error(u?.error?.message ?? "Cloudinary rejected the upload.");
        const reg = await (await fetch("/api/admin/media", {
          method: "POST", headers: H,
          body: JSON.stringify({
            publicId: u.public_id,
            url: u.secure_url,
            width: u.width,
            height: u.height,
            format: u.format,
            bytes: u.bytes,
            hash, folder,
            alt: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
          })
        })).json();
        if (!reg.ok) throw new Error(reg.error);
        setItems((l) => [reg.item, ...l]);
        if (mode === "manage") {
          setSel(reg.item.id);
        } else {
          setPicked((p) => (multi ? [...p, reg.item.id] : [reg.item.id]));
        }
        say(`${f.name} uploaded`);
      } catch (e) {
        say(`${f.name} couldn't upload: ${e instanceof Error ? e.message : "unknown error"}. Try again.`, true);
      } finally {
        setBusy((b) => b - 1);
      }
    }
  }

  async function save(id: string, alt: string, caption: string) {
    const d = await (await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: H,
      body: JSON.stringify({ alt, caption })
    })).json().catch(() => ({}));
    if (!d.ok) {
      return say(d.error ?? "Couldn't save changes. Try again.", true);
    }
    setItems((l) => l.map((i) => (i.id === id ? { ...i, alt, caption } : i)));
    say("Saved");
  }
  async function del(id: string) {
    const d = await (await fetch(`/api/admin/media/${id}`, {
      method: "DELETE"
    })).json().catch(() => ({}));
    if (!d.ok) {
      return say(d.error ?? "Couldn't delete the image. Try again.", true);
    }
    setItems((l) => l.filter((i) => i.id !== id));
    setSel(null);
    say("Image deleted");
  }

  const shown = items.filter((i) => (!unused || !i.usedIn.length) && (!q || `${i.alt} ${i.publicId}`.toLowerCase().includes(q.toLowerCase())));
  const cur = items.find((i) => i.id === sel);
  const click = (i: MediaItem) => (mode === "manage" ? setSel(i.id) : setPicked((p) => (p.includes(i.id) ? p.filter((x) => x !== i.id) : multi ? [...p, i.id] : [i.id])));

  return (
    <div className={`lib ${mode}`}>
      <div className="libbar">
        <input aria-label="Search images" placeholder="Search by name or alt text" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="chk">
          <input type="checkbox" checked={unused} onChange={(e) => setUnused(e.target.checked)} />
          Unused only
        </label>
        <select aria-label="Upload folder" value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="projects">Projects</option>
          <option value="site">Site</option>
          <option value="misc">Misc</option>
        </select>
        <button className="btn" onClick={() => fileRef.current?.click()}>{busy ? `Uploading ${busy}…` : "Upload images"}</button>
        <input ref={fileRef} hidden type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          onChange={(e) => {
            if (e.target.files)
              upload(e.target.files); e.target.value = "";
          }} />
        {mode === "pick" && (
          <>
            <button className="btn p" disabled={!picked.length} onClick={() => onPick?.(items.filter((i) => picked.includes(i.id)))}>{picked.length ? `Use ${picked.length} image${picked.length > 1 ? "s" : ""}` : "Select an image"}</button>
            <button className="btn" onClick={onClose}>Cancel</button>
          </>
        )}
      </div>
      <div className={`libbody ${mode === "manage" && cur ? "has" : ""}`}>
        <div className="grid" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}>
          {loading && <p className="muted">Loading your library…</p>}
          {!loading && !items.length && <p className="muted">Your library is empty. Drag images here or choose Upload images.</p>}
          {!loading && !!items.length && !shown.length && <p className="muted">No images match. Clear the search or filter.</p>}
          {shown.map((i) => {
            const on = mode === "manage" ? sel === i.id : picked.includes(i.id);
            return (
              <button key={i.id} className={`tile ${on ? "on" : ""}`} onClick={() => click(i)} aria-pressed={on}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimize(i.url, 300)} alt={i.alt} loading="lazy" />
                {i.usedIn.length > 0 && <span className="used">Used in {i.usedIn.length}</span>}
              </button>
            );
          })}
        </div>
        {mode === "manage" && cur && <Detail key={cur.id} item={cur} onSave={(a, c) => save(cur.id, a, c)} onDelete={() => del(cur.id)} />}
      </div>
      {node}
    </div>
  );
}
