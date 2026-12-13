"use client";
import { useState } from "react";
import { PageHead, Text } from "@/components/admin-ui";
import { useToast } from "@/components/useToast";

export default function SecurityForm() {
  const [f, setF] = useState({ currentPassword: "", username: "", newPassword: "", newSecretCode: "" });
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  const { say, node } = useToast();
  const up = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));
  async function save() {
    setBusy(true);
    try {
      const d = await (
        await fetch("/api/admin/security",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(f)
          }
        )).json().catch(() => ({}));
      if (!d.ok) say(d.error ?? "Couldn't update. Try again.", true);
      else {
        say("Updated. Use the new details next time you sign in.");
        setF({ currentPassword: "", username: "", newPassword: "", newSecretCode: "" });
      }
    } catch {
      say("Couldn't reach the server. Try again.", true);
    }
    setBusy(false);
    setAsk(false);
  }
  return (
    <div className="apage form">
      <PageHead title="Security" hint="Leave a field empty to keep it as it is." />
      <Text label="New username" value={f.username} onChange={up("username")} autoComplete="off" />
      <Text label="New password (10+ characters)" type="password" value={f.newPassword} onChange={up("newPassword")} autoComplete="new-password" />
      <Text label="New secret code (6+ characters)" type="password" value={f.newSecretCode} onChange={up("newSecretCode")} autoComplete="off" hint="The old code stops working as soon as you save." />
      <h2 className="serif sub">Confirm it's you</h2>
      <Text label="Current password" type="password" value={f.currentPassword} onChange={up("currentPassword")} autoComplete="current-password" />
      {!ask ? <button className="btn p" disabled={busy || !f.currentPassword || !(f.username || f.newPassword || f.newSecretCode)} onClick={() => setAsk(true)}>Update</button> : (
        <div className="acts">
          <span>Apply these changes?</span>
          <button className="btn p" disabled={busy} onClick={save}>{busy ? "Updating…" : "Yes, update"}</button>
          <button className="btn" onClick={() => setAsk(false)}>Cancel</button>
        </div>
      )}
      {node}
    </div>
  );
}
