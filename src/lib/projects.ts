import { db } from "./db";
import { Project } from "@/models";

export interface PubProject {
  slug: string;
  title: string;
  summary: string;
  type: string;
  year: number;
  featured: boolean;
  coverUrl: string | null;
  coverAlt: string;
  liveUrl: string;
  githubUrl: string;
  role: string;
  timeline: string;
  stack: string[];
  problem: string;
  built: string;
  howItWorks: string;
  challenges: string;
  result: string;
  gallery: {
    url: string;
    alt: string
  }[];
}
/* eslint-disable @typescript-eslint/no-explicit-any */
const shape = (d: any): PubProject => ({
  slug: d.slug,
  title: d.title,
  summary: d.summary ?? "",
  type: d.type,
  year: d.year,
  featured: !!d.featured,
  coverUrl: d.coverMedia?.url ?? null,
  coverAlt: d.coverMedia?.alt || d.title,
  liveUrl: d.liveUrl ?? "",
  githubUrl: d.githubUrl ?? "",
  role: d.role ?? "",
  timeline: d.timeline ?? "",
  stack: d.stack ?? [],
  problem: d.problem ?? "",
  built: d.built ?? "",
  howItWorks: d.howItWorks ?? "",
  challenges: d.challenges ?? "",
  result: d.result ?? "",
  gallery: (d.gallery ?? []).filter((g: any) => g && g.url).map((g: any) => ({ url: g.url, alt: g.alt || d.title })),
});

export async function getPublished(): Promise<PubProject[]> {
  await db();
  const docs = await Project.find({
    status: "published"
  }).sort({
    featured: -1,
    order: 1,
    year: -1,
    createdAt: -1
  }).populate("coverMedia").lean();
  return docs.map(shape);
}

export async function getProject(slug: string): Promise<PubProject | null> {
  await db();
  const d = await Project.findOne({ 
    slug, 
    status: "published" 
  }).populate("coverMedia").populate("gallery").lean();
  return d ? shape(d) : null;
}
