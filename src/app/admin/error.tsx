"use client";
import { useEffect } from "react";
export default function AdminError({ reset }: {
  error: Error & { digest?: string };
  reset: () => void
}) {
  useEffect(() => {
    console.error("Admin page error");
  }, []
  );
  return <main className="center">
    <p className="mono">STUDIO / ERROR</p>
    <h1 className="serif big">This screen hit a snag.</h1>
    <p className="muted">Your unsaved form input is still in the browser. Try loading this screen again.</p>
    <p className="muted">If the problem persists, please contact support.</p>
    <button className="btn p" onClick={() => reset()}>Reload screen</button>
  </main>;
}
