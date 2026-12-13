import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { db } from "@/lib/db";
import { Project } from "@/models";
import ProjectForm, { Lite, PState } from "./ProjectForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit project" };

/* eslint-disable @typescript-eslint/no-explicit-any */
const lite = (m: any): Lite | null => (m && m.url ? {
  id: String(m._id),
  url: m.url,
  alt: m.alt ?? ""
} : null);

export default async function EditProject({ params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) notFound();
  await db();
  const d: any = await Project.findById(params.id).populate("coverMedia").populate("gallery").lean();
  if (!d) notFound();
  const initial: PState = {
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    summary: d.summary ?? "",
    type: d.type,
    year: d.year,
    status: d.status,
    featured: !!d.featured,
    liveUrl: d.liveUrl ?? "",
    githubUrl: d.githubUrl ?? "",
    role: d.role ?? "",
    timeline: d.timeline ?? "",
    stack: (d.stack ?? []).join(", "),
    cover: lite(d.coverMedia),
    gallery: (d.gallery ?? []).map(lite).filter(Boolean) as Lite[],
    problem: d.problem ?? "",
    built: d.built ?? "",
    howItWorks: d.howItWorks ?? "",
    challenges: d.challenges ?? "",
    result: d.result ?? "",
  };
  return <ProjectForm initial={initial} />;
}
