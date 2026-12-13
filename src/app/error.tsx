"use client";
import { useEffect } from "react";
export default function Error({ reset }: {
  error: Error & { digest?: string }; reset: () => void
}) {
  useEffect(() => {
    console.error("Public site error");
  }, []);
  return <main className="center">
    <p className="mono">PAGE ERROR</p>
    <h1 className="serif big">Something broke.</h1>
    <p className="muted">The page could not be loaded. Your work has not been changed.</p>
    <p className="muted">Please try again later.</p>
    <button className="btn p" onClick={() => reset()}>
      Try again
      <span aria-hidden>↗</span>
    </button>
  </main>;
}
