"use client";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";

export function useToast() {
  const [t, setT] = useState<{ t: string; bad: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setMounted(true), []);
  const say = useCallback((text: string, bad = false) => {
    if (timer.current) clearTimeout(timer.current);
    setT({ t: text, bad });
    timer.current = setTimeout(() => setT(null), 4200);
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const node = mounted && t ? createPortal(
    <div className={`toast ${t.bad ? "bad" : ""}`} role={t.bad ? "alert" : "status"}
      aria-live={t.bad ? "assertive" : "polite"}>{t.t}</div>,
    document.body,
  ) : null;
  return { say, node };
}
