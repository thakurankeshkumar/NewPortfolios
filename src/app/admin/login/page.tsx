"use client";
import { useState } from "react";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: f.get("username"), password: f.get("password") })
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) { window.location.href = "/admin"; return }
      setError(d.error ?? "Sign-in failed. Enter the secret code on the contact page again and retry.");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return <main className="login-page">
    <div className="login-shell">
      <section className="login-intro">
        <p className="kicker">ANKESH / PRIVATE STUDIO</p>
        <h1 className="serif">Welcome<br />
          <em>back.</em>
        </h1>
        <p>Manage the work, writing, media and public site from one focused workspace.</p>
        <p className="muted">Only authorized users can access this area.</p>
        <div className="login-mark"><span className="dot" /> Secure admin access</div>
      </section>
      <section className="login-card">
        <div className="login-card-head">
          <span className="mono">SIGN IN</span>
          <span className="mono">01 / 01</span>
        </div>
        <h2 className="serif">Enter your details.</h2>
        {error && <div className="banner bad" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="u">Username</label>
            <input id="u" name="username" autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input id="p" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button className="btn p" disabled={busy}>
            {busy ? "Signing in…" : "Sign in ↗"}
          </button>
        </form>
        <p className="mono login-private">PRIVATE AREA · NOINDEX</p>
      </section>
    </div>
  </main>
}
