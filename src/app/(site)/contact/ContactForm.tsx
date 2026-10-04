"use client";
import { useState } from "react";

type Fields = Partial<Record<"name" | "email" | "type" | "message", string[]>>;
const HINT: Record<string, string> = {
  internship: "Which role or team, and what would you like to talk about?",
  freelance: "What are you building, and by when?",
  hello: "What's on your mind?",
};

export default function ContactForm({ initialType = "hello", service = "", acceptingMessages = true }: { initialType?: string; service?: string; acceptingMessages?: boolean }) {
  const [type, setType] = useState(initialType);
  const [msg, setMsg] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [startedAt] = useState(() => Date.now());

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget);
    setState("sending");
    setFields({});
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.get("name"), email: f.get("email"), type, message: msg, service, website: f.get("website"), startedAt }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok && data.r) {
        window.location.href = data.r;
        return;
      }
      if (data.ok) return setState("done");
      setFields(data.fields ?? {});
      setError(data.error ?? "Something went wrong. Your message is still here; try again.");
      setState("error");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again. Your message is still here.");
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="banner ok" role="status">
        Thanks, your message is in. I'll reply to the email you gave soon.
        <div style={{ marginTop: 10 }}><button className="btn p" onClick={() => { setState("idle"); setMsg(""); }}>Send another</button></div>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate>
      {!acceptingMessages && <div className="banner" role="status">New messages are currently paused. This form remains available for secure admin access.</div>}
      {state === "error" && <div className="banner bad" role="alert">{error}</div>}
      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" required />{fields.name && <span className="err">{fields.name[0]}</span>}</div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />{fields.email && <span className="err">Enter a valid email address.</span>}</div>
      <div className="field"><label htmlFor="type">What's this about?</label>
        <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="internship">Internship</option><option value="freelance">Freelance project</option><option value="hello">Just saying hi</option>
        </select></div>
      <div className="field"><label htmlFor="message">Message</label>
        <textarea id="message" rows={7} value={msg} maxLength={2000} placeholder={HINT[type]} onChange={(e) => setMsg(e.target.value)} required />
        <span className="mono">{msg.length}/2000</span>{fields.message && <span className="err">Write at least 10 characters.</span>}</div>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" className="btn p" disabled={state === "sending"}>{state === "sending" ? "Checking…" : acceptingMessages ? "Send message ↗" : "Continue"}</button>
    </form>
  );
}
