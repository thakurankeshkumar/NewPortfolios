"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { optimize } from "@/lib/img";
import type { PubProject } from "@/lib/projects";

const labelFor = (type: string) => type.replace(/[-_]/g, " ");

export default function ProjectShowcase({ projects }: { projects: PubProject[] }) {
  const filters = useMemo(() => ["all", ...Array.from(new Set(projects.map((project) => project.type)))], [projects]);
  const [activeFilter, setActiveFilter] = useState("all");
  const filtered = activeFilter === "all" ? projects : projects.filter((project) => project.type === activeFilter);

  return (
    <>
      <div className="project-toolbar">
        <div className="project-filters" role="tablist" aria-label="Filter featured projects">
          {filters.map((filter) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              className={activeFilter === filter ? "active" : ""}
              key={filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter === "all" ? "All work" : labelFor(filter)}
            </button>
          ))}
        </div>
        <span className="mono project-count">{String(filtered.length).padStart(2, "0")}
          shown
        </span>
      </div>
      <div className="project-grid-new">
        {filtered.map((project, index) => (
          <Link
            href={`/work/${project.slug}`}
            className={`project-card-new card-${(index % 4) + 1}`}
            key={project.slug}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
              event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
            }}
          >
            <div className="project-card-image">
              {project.coverUrl ? <img src={optimize(project.coverUrl, 1000)} alt={project.coverAlt} loading="lazy" /> : <span className="mono">PROJECT / {String(index + 1).padStart(2, "0")}</span>}
              <span className="project-arrow">↗</span>
            </div>
            <div className="project-card-meta"><span>
              {String(project.year)}
            </span>
              <span>{labelFor(project.type)}</span>
            </div>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            {project.stack.length > 0 && <small>{project.stack.slice(0, 4).join(" · ")}</small>}
            <span className="project-card-link">View case study <b>↗</b></span>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <p className="project-empty">
        No featured work in this category yet.
      </p>
      }
    </>
  );
}
