"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { optimize } from "@/lib/img";
import { useToast } from "@/components/useToast";

export interface Row {
    id: string;
    title: string;
    slug: string;
    status: "draft" | "published";
    featured: boolean;
    year: number;
    cover: string | null;
    updatedAt: string
}
const H = {
    "Content-Type": "application/json"
};

export default function ProjectsClient({ initial }: { initial: Row[] }) {
    const [rows, setRows] = useState(initial),
        [q, setQ] = useState(""),
        [filter, setFilter] = useState("all"),
        [ask, setAsk] = useState<Row | null>(null),
        [busy, setBusy] = useState(false),
        [action, setAction] = useState<string | null>(null);
    const { say, node } = useToast();
    const router = useRouter();

    useEffect(() => {
        if (!ask) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !action) setAsk(null)
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey)
    }, [ask, action]);
    const shown = useMemo(() => rows.filter(r => (filter === "all" || r.status === filter || (filter === "featured" && r.featured)) && (!q || `${r.title} ${r.slug}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, filter]);
    async function create() {
        setBusy(true);
        try {
            const r = await fetch("/api/admin/projects", {
                method: "POST",
                headers: H,
                body: JSON.stringify({
                    title: "Untitled project"
                })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || !d.ok) throw new Error(d.error ?? "Couldn't create the project.");
            router.push(`/admin/projects/${d.id}`)
        } catch (e) {
            say(e instanceof Error ? e.message : "Couldn't create the project. Try again.", true);
            setBusy(false)
        }
    }
    async function feature(r: Row) {
        if (action) return;
        setAction(`feature:${r.id}`);
        try {
            const res = await fetch(`/api/admin/projects/${r.id}`, {
                method: "PATCH",
                headers: H,
                body: JSON.stringify({
                    featured: !r.featured
                })
            });
            const d = await res.json().catch(() => ({}));
            if (!res.ok || !d.ok) throw new Error(d.error ?? "Couldn't update the project.");
            setRows(l => l.map(x => x.id === r.id ? { ...x, featured: !r.featured } : x));
            say(r.featured ? "Removed from Home" : "Added to Home")
        } catch (e) {
            say(e instanceof Error ? e.message : "Couldn't update the project. Try again.", true)
        } finally {
            setAction(null)
        }
    }
    async function remove(r: Row) {
        if (action) return;
        setAction(`delete:${r.id}`);
        try {
            const res = await fetch(`/api/admin/projects/${r.id}`, { method: "DELETE" });
            const d = await res.json().catch(() => ({}));
            if (!res.ok || !d.ok) throw new Error(d.error ?? "Couldn't delete the project.");
            setRows(l => l.filter(x => x.id !== r.id));
            setAsk(null);
            say("Project deleted")
        } catch (e) {
            say(e instanceof Error ? e.message : "Couldn't delete the project. Try again.", true)
        } finally {
            setAction(null)
        }
    }
    return <div className="apage">
        <div className="ahead">
            <div>
                <h1 className="serif">Projects</h1>
                <p className="hint">Build a library of case studies. Published projects can be featured on Home.</p>
            </div>
            <button className="btn p" onClick={create} disabled={busy}>＋ {busy ? "Creating…" : "New project"}</button>
        </div>
        <div className="admin-card project-filters-card" style={{ marginBottom: 18 }}>
            <div className="acts">
                <input aria-label="Search projects" placeholder="Search title or slug…" value={q} onChange={e => setQ(e.target.value)} style={{ flex: 1, minWidth: 220 }} className="admin-search" />
                <select className="admin-select" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter projects">
                    <option value="all">All projects</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                    <option value="featured">Featured</option>
                </select>
                <span className="mono project-result-count">{shown.length} shown</span>
            </div>
        </div>
        {shown.length === 0 ? <div className="admin-card">
            <p className="muted">{rows.length === 0 ? "Your project library is empty. Start with a case study you can explain end-to-end." : "No projects match those filters. Try a different search."}</p>
        </div> : <div className="tbl-wrap project-table">
            <table className="tbl">
                <thead>
                    <tr>
                        <th>Project</th>
                        <th>Status</th>
                        <th>Home</th>
                        <th>Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>{shown.map(r => <tr key={r.id}><td>
                    <Link href={`/admin/projects/${r.id}`} className="cell">{r.cover ? <img src={optimize(r.cover, 120)} alt="" /> : <span className="ph" />}<span className="project-name-cell">
                        <strong>{r.title || "Untitled project"}</strong>
                        <span className="mono">{r.year} · /{r.slug}</span>
                    </span>
                    </Link>
                </td>
                    <td>
                        <span className={`status-badge ${r.status}`}>{r.status}</span>
                    </td>
                    <td>
                        <button type="button" className={`btn project-feature-btn ${r.featured ? "is-featured" : ""}`} disabled={(r.status !== "published" && !r.featured) || action === `feature:${r.id}`} onClick={() => feature(r)}>{action === `feature:${r.id}` ? "Updating…" : r.featured ? "★ Featured" : "☆ Feature"}</button>
                    </td>
                    <td className="mono project-date" suppressHydrationWarning>{new Date(r.updatedAt).toLocaleDateString("en-GB")}</td>
                    <td>
                        <div className="acts">
                            <Link className="btn" href={`/admin/projects/${r.id}`}>Edit</Link>
                            {r.status === "published" && <Link className="btn" href={`/work/${r.slug}`} target="_blank">View ↗</Link>}
                            <button type="button" className="btn d" onClick={() => setAsk(r)}>Delete</button>
                        </div>
                    </td>
                </tr>
                )
                }
                </tbody>
            </table>
        </div>
        }
        {ask && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !action) setAsk(null) }}>
            <div className="admin-confirm project-delete-modal" role="dialog" aria-modal="true" aria-labelledby="project-delete-title">
                <span className="admin-confirm-icon">!</span>
                <p className="kicker">DESTRUCTIVE ACTION</p>
                <h2 id="project-delete-title">Delete this project?</h2>
                <p>This will permanently remove <strong>{ask.title || "Untitled project"}</strong> and its case study from the studio. This cannot be undone.</p>
                <div className="project-delete-summary">
                    <p><strong>{ask.title || "Untitled project"}</strong> - <span className={`status-badge ${ask.status}`}>{ask.status}</span><span className="mono">/{ask.slug}</span></p>
                </div>
                <div className="acts">
                    <button type="button" className="btn" disabled={!!action} onClick={() => setAsk(null)}>Keep project</button>
                    <button type="button" className="btn d" disabled={action === `delete:${ask.id}`} onClick={() => remove(ask)}>{action === `delete:${ask.id}` ? "Deleting…" : "Delete permanently"}</button>
                </div>
            </div>
        </div>
        }
        {node}
    </div>
}
