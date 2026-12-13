"use client";
import { useState } from "react";

export interface Msg {
  id: string; name: string; email: string; type: string; body: string; service: string;
  status: "new" | "in-progress" | "done"; isRead: boolean; isStarred: boolean; isArchived: boolean; createdAt: string;
}
type Tab = "inbox" | "starred" | "archived";
const LABEL: Record<string, string> = { internship: "Internship", freelance: "Freelance", hello: "Just saying hi" };

export default function InboxClient({ initial }: { initial: Msg[] }) {
  const [msgs, setMsgs] = useState(initial);
  const [tab, setTab] = useState<Tab>("inbox");
  const [sel, setSel] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<{ t: string; bad?: boolean } | null>(null);

  const say = (t: string, bad = false) => {
    setToast({ t, bad });
    setTimeout(() => setToast(null), 3500);
  };
  const shown = msgs.filter((m) => (tab === "archived" ? m.isArchived : tab === "starred" ? m.isStarred && !m.isArchived : !m.isArchived));
  const cur = msgs.find((m) => m.id === sel) ?? null;
  function notifyUnread(delta: number) {
    if (delta !== 0) window.dispatchEvent(new CustomEvent("admin:unread-change", { detail: delta }));
  }

  async function change(id: string, c: Partial<Msg>, ok?: string) {
    const prev = msgs;
    const before = prev.find((m) => m.id === id);
    const afterUnread = before && c.isRead !== undefined ? c.isRead === false : before?.isRead === false;
    const afterArchived = before && c.isArchived !== undefined ? c.isArchived : before?.isArchived;
    const beforeCounted = Boolean(before && !before.isRead && !before.isArchived);
    const afterCounted = Boolean(before && afterUnread && !afterArchived);
    setMsgs((l) => l.map((m) => (m.id === id ? { ...m, ...c } : m)));
    try {
      const r = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(c)
      });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) throw new Error(d.error);
      if (beforeCounted !== afterCounted) notifyUnread(afterCounted ? 1 : -1);
      if (ok) say(ok);
    } catch (e) {
      setMsgs(prev);
      say(e instanceof Error && e.message ? `Couldn't update: ${e.message}` : "Couldn't update that message. Try again.", true);
    }
  }
  async function remove(id: string) {
    try {
      const r = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE"
      });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) throw new Error(d.error);
      const deleted = msgs.find((m) => m.id === id);
      if (deleted && !deleted.isRead && !deleted.isArchived) notifyUnread(-1);
      setMsgs((l) => l.filter((m) => m.id !== id));
      setSel(null);
      say("Message deleted");
    } catch (e) {
      say(e instanceof Error && e.message ? `Couldn't delete: ${e.message}` : "Couldn't delete that message. Try again.", true);
    }
    setConfirm(false);
  }
  function open(m: Msg) {
    setSel(m.id);
    setConfirm(false);
    if (!m.isRead) change(m.id, { isRead: true });
  }

  return (
    <div className="pane">
      <div className="list">
        <div className="tabs">
          {(["inbox", "starred", "archived"] as Tab[]).map((t) => (
            <button key={t} className={`tab ${tab === t ? "on" : ""}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
        {shown.length === 0 && <p style={{ padding: 20, color: "var(--muted)" }}>{tab === "inbox" ? "No messages yet. When someone writes through the contact page, it shows up here." : "Nothing here."}</p>}
        {shown.map((m) => (
          <button key={m.id} className={`row ${sel === m.id ? "sel" : ""}`} onClick={() => open(m)}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {!m.isRead && <span className="dot" style={{ margin: 0 }} aria-label="Unread" />}
              <strong style={{ fontWeight: m.isRead ? 400 : 600 }}>
                {m.name}
              </strong>
              <span className="mono">
                {LABEL[m.type]}
              </span>
              {m.isStarred && <span aria-label="Starred">★</span>}
            </div>
            <div className="pv">
              {m.body}
            </div>
          </button>
        ))}
      </div>
      <div className={`detail ${cur ? "mobile-open" : ""}`}>
        {!cur ? <p style={{ padding: 20, color: "var(--muted)" }}>Select a message to read it.</p> : (
          <>
            <h1 className="serif" style={{ fontSize: 28 }}>{cur.name}</h1>
            <p className="mono" style={{ margin: "6px 0 20px" }}>{cur.email} · {LABEL[cur.type]}{cur.service ? ` · ${cur.service}` : ""} · <span suppressHydrationWarning>{new Date(cur.createdAt).toLocaleString()}</span></p>
            <p style={{ whiteSpace: "pre-wrap", maxWidth: "65ch", marginBottom: 28 }}>{cur.body}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <a className="btn p" href={`mailto:${cur.email}?subject=${encodeURIComponent("Re: your message")}`}>Reply</a>
              <button className="btn" onClick={() => change(cur.id, { isStarred: !cur.isStarred })}>{cur.isStarred ? "Unstar" : "Star"}</button>
              <button className="btn" onClick={() => change(cur.id, { isArchived: !cur.isArchived }, cur.isArchived ? "Moved to inbox" : "Archived")}>{cur.isArchived ? "Move to inbox" : "Archive"}</button>
              <button className="btn" onClick={() => change(cur.id, { isRead: false }, "Marked unread")}>Mark unread</button>
              <select value={cur.status} onChange={(e) => change(cur.id, { status: e.target.value as Msg["status"] }, "Status updated")} aria-label="Status" className="btn">
                <option value="new">New</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <button className="btn d" onClick={() => setConfirm(true)}>Delete</button>
            </div>
          </>
        )}
      </div>
      {confirm && cur && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => {
        if (e.target === e.currentTarget) setConfirm(false);
      }}>
        <div className="admin-confirm" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <span className="admin-confirm-icon">!</span>
          <h2 id="delete-title">Delete this message?</h2>
          <p>This permanently removes the message from <strong>{cur.name}</strong>. This action cannot be undone.</p>
          <div className="acts">
            <button className="btn" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn d" onClick={() => remove(cur.id)}>Delete message</button>
          </div>
        </div>
      </div>}
      {toast && <div className={`toast ${toast.bad ? "bad" : ""}`} role="status">{toast.t}</div>}
    </div>
  );
}
