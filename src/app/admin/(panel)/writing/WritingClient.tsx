"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHead } from "@/components/admin-ui";
import { useToast } from "@/components/useToast";
export interface Row {
    id: string;
    title: string;
    slug: string;
    status: "draft" | "published";
    tags: string[];
    updatedAt: string
}

const H = {
    "Content-Type": "application/json"
};
export default function WritingClient({ initial }: { initial: Row[] }) {
    const [rows, setRows] = useState(initial),
        [q, setQ] = useState(""),
        [filter, setFilter] = useState("all"),
        [ask, setAsk] = useState<string | null>(null),
        [busy, setBusy] = useState(false);
    const { say, node } = useToast();
    const router = useRouter();
    const shown = useMemo(() => rows.filter(r => (filter === "all" || r.status === filter) && (!q || `${r.title} ${r.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))),
        [rows, q, filter]);
    async function create() {
        setBusy(true);
        try {
            const r = await fetch("/api/admin/posts", {
                method: "POST",
                headers: H,
                body: JSON.stringify({
                    title: "Untitled post"
                })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || !d.ok) throw new Error(d.error ?? "Couldn't create the post."); router.push(`/admin/writing/${d.id}`)
        } catch (e) {
            say(e instanceof Error ? e.message : "Couldn't create the post. Try again.", true);
            setBusy(false)
        }
    }
    async function remove(r: Row) {
        try {
            const res = await fetch(`/api/admin/posts/${r.id}`, {
                method: "DELETE"
            });
            const d = await res.json().catch(() => ({}));
            if (!res.ok || !d.ok) throw new Error(d.error ?? "Couldn't delete the post."); setRows(l => l.filter(x => x.id !== r.id)); setAsk(null); say("Post deleted")
        } catch (e) { say(e instanceof Error ? e.message : "Couldn't delete the post. Try again.", true) }
    }
    return <div className="apage writing-studio">
        <PageHead title="Writing" hint="Shape ideas into clear, useful stories, then publish when they are ready.">
            <button type="button" className="btn p" disabled={busy} onClick={create}>＋ {busy ? "Creating…" : "New post"}</button>
        </PageHead>
        <div className="writing-intro"><span className="kicker">EDITORIAL WORKSPACE</span>
            <strong>{rows.length} {rows.length === 1 ? "story" : "stories"} in your library</strong>
            <span className="muted">Keep drafts focused and publish with intent.</span>
        </div>
        <div className="admin-card writing-filters">
            <div className="writing-filter-copy">
                <span className="kicker">FIND A STORY</span>
                <span className="muted">Search by title or tag</span>
            </div>
            <div className="writing-filter-controls">
                <input aria-label="Search writing" className="admin-search" placeholder="Search title or tag…" value={q} onChange={e => setQ(e.target.value)} />
                <select className="admin-select" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter writing">
                    <option value="all">All stories</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                </select>
                <span className="mono">{shown.length} shown</span>
            </div>
        </div>
        {shown.length === 0 ? <div className="admin-card writing-empty">
            <p className="muted">{rows.length === 0 ? "No posts yet. Create a draft and write when you have something worth sharing." : "No posts match those filters."}</p>
        </div> : <div className="tbl-wrap writing-table">
            <table className="tbl">
                <thead>
                    <tr>
                        <th>Story</th>
                        <th>Status</th>
                        <th>Tags</th>
                        <th>Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>{shown.map(r => <tr key={r.id}><td>
                    <Link href={`/admin/writing/${r.id}`} className="cell">
                        <span className="writing-row-mark" />
                        <span className="project-name-cell"><strong>{r.title || "Untitled post"}</strong><span className="mono">/{r.slug}</span></span>
                    </Link>
                </td>
                    <td>
                        <span className={`status-badge ${r.status}`}>{r.status}</span>
                    </td>
                    <td>
                        <div className="chips writing-tags">{r.tags.slice(0, 3).map(t => <span className="chip" key={t}>{t}</span>)}</div></td><td className="mono writing-date" suppressHydrationWarning>{new Date(r.updatedAt).toLocaleDateString("en-GB")}</td><td>{ask === r.id ? <div className="acts"><span className="delete-prompt">Delete this post?</span><button type="button" className="btn d" onClick={() => remove(r)}>Delete</button><button type="button" className="btn" onClick={() => setAsk(null)}>Cancel</button></div> : <div className="acts"><Link className="btn" href={`/admin/writing/${r.id}`}>Edit</Link>{r.status === "published" && <Link className="btn" href={`/writing/${r.slug}`} target="_blank">View ↗</Link>}<button type="button" className="btn d" onClick={() => setAsk(r.id)}>Delete</button></div>}</td></tr>)}</tbody></table></div>}{node}</div>
}
