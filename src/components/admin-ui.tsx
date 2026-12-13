"use client";
import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./useToast";

type Obj = Record<string, any>;

// eslint-disable-line @typescript-eslint/no-explicit-any

export function useSettingsForm<T extends Obj>(initial: T) {
  const [v, setV] = useState<T>(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const { say, node } = useToast();
  const router = useRouter();
  const set = <K extends keyof T>(k: K, p: Partial<T[K]>) => {
    setV((o) => ({ ...o, [k]: { ...o[k], ...p } }));
    setDirty(true);
  };
  const setRaw = (p: Partial<T>) => {
    setV((o) => ({ ...o, ...p })); setDirty(true);
  };
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH", headers: {
          "Content-Type": "application/json"
        }, body:
          JSON.stringify(v)
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) {
        say(d.error ?? "Couldn't save. Your changes are still here.", true);
      } else {
        setDirty(false);
        say("Changes saved");
        router.refresh();
      }
    } catch {
      say("Couldn't reach the server. Your changes are still here.", true);
    } finally {
      setSaving(false);
    } ``
  }
  const bar = <div className="savebar">
    {dirty && <span className="mono">Unsaved</span>}
    <button className="btn p" disabled={saving || !dirty} onClick={save}>
      {saving ? "Saving…" : "Save changes"}
    </button>
  </div>;
  return { v, set, setRaw, save, saving, dirty, node, bar };
}
export function PageHead({
  title,
  hint,
  children
}: {
  title: string;
  hint?: string;
  children?: React.ReactNode
}) {
  return <div className="ahead"><div><h1 className="serif">{title}</h1>
    {hint && <p className="hint">{hint}</p>}
  </div>
    <div className="acts">{children}</div></div>;
}
export function Text({
  label, value,
  onChange, hint, ...r }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    hint?: string
  } & Omit<React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange">) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <input id={id} value={value} onChange={e => onChange(e.target.value)}
      {...r} />
    {hint && <span className="mono">{hint}</span>}</div>;
}
export function Area({
  label, value,
  onChange, rows = 4,
  hint }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    rows?: number;
    hint?: string
  }) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <textarea id={id} rows={rows}
      value={value}
      onChange={e => onChange(e.target.value)}
    />{hint && <span className="mono">{hint}</span>}
  </div>;
}


export function Check({
  label, checked,
  onChange, disabled
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean
}) {
  return <label className="chk">
    <input type="checkbox" checked={checked}
      disabled={disabled}
      onChange={e => onChange(e.target.checked)}
    /><span>{label}</span>
  </label>;
}


export function ArrayEditor<T>({
  items, onChange,
  blank, noun,
  render }: {
    items: T[];
    onChange: (v: T[]) => void;
    blank: T;
    noun: string;
    render: (it: T, up: (p: Partial<T>) => void, i: number) => React.ReactNode
  }) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const c = [...items];[c[i], c[j]] = [c[j], c[i]]; onChange(c)
  };
  return <div className="arr">{items.length === 0 && <div className="banner">No {noun}s yet. Add your first one below.</div>}{items.map((it, i) => <div className="item" key={i}>{render(it, p => onChange(items.map((x, j) => j === i ? ({ ...x, ...p } as T) : x)), i)}<div className="acts"><button type="button" className="btn" disabled={i === 0} onClick={() => move(i, -1)}>↑ Move</button><button type="button" className="btn" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓ Move</button><button type="button" className="btn d" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button></div></div>)}<button type="button" className="btn" onClick={() => onChange([...items, { ...blank }])}>+ Add {noun}</button></div>;
}
