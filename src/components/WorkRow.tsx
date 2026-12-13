"use client";

import Link from "next/link";
import { useRef } from "react";
import { optimize } from "@/lib/img";
import type { PubProject } from "@/lib/projects";

export default function WorkRow({ p, flip }: { p: PubProject; flip?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  function tilt(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType === "touch") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty("--tilt-x", `${(y * -5).toFixed(2)}deg`);
    node.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
    node.style.setProperty("--spot-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    node.style.setProperty("--spot-y", `${((y + 0.5) * 100).toFixed(1)}%`);
    node.style.transform = `perspective(1400px) rotateX(${(y * -5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
  }

  function resetTilt() {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--tilt-x", "0deg");
    node.style.setProperty("--tilt-y", "0deg");
    node.style.setProperty("--spot-x", "50%");
    node.style.setProperty("--spot-y", "50%");
    node.style.removeProperty("transform");
  }

  return (
    <article ref={ref} onPointerMove={tilt} onPointerLeave={resetTilt}
      className={`work ${flip ? "flip" : ""} work-animate`}>
      <Link href={`/work/${p.slug}`} className="shot-link"
        aria-label={`Open ${p.title} case study`}>
        {p.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="shot"
            src={optimize(p.coverUrl, 1100)}
            alt={p.coverAlt} loading="lazy" />
        ) : <span style={{ display: "grid", placeItems: "center", height: "100%" }}
          className="mono">
          PROJECT NOTE / IMAGE TO BE ADDED
        </span>}
      </Link>
      <div className="work-copy">
        <div className="work-meta">
          <span className="mono">
            {String(p.year)}
          </span>
          <span className="tagline">
            {p.type.replace("-", " ")}
          </span>
          {p.role && <span className="tagline">{p.role}</span>}
        </div>
        <h2 className="serif">
          {p.title}
        </h2>
        <p className="summary">
          {p.summary}
        </p>
        {p.stack.length > 0 && <p className="mono">{p.stack.slice(0, 5).join(" · ")}</p>}
        <Link href={`/work/${p.slug}`}
          className="acc">
          Read case study
          <span aria-hidden>↗</span>
        </Link>
      </div>
    </article>
  );
}
