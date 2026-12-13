import { db } from "./db";
import { Post } from "@/models";

export interface PubPost { 
  slug: string; 
  title: string; 
  excerpt: string; 
  bodyHtml: string; 
  tags: string[]; 
  publishedAt: string; 
  readingTime: number; 
  coverUrl: string | null; 
  coverAlt: string 
}
/* eslint-disable @typescript-eslint/no-explicit-any */
const shape = (d: any): PubPost => ({
  slug: d.slug, 
  title: d.title, 
  excerpt: d.excerpt ?? "", 
  bodyHtml: d.bodyHtml ?? "", 
  tags: d.tags ?? [],
  publishedAt: new Date(d.publishedAt ?? d.createdAt).toISOString(), 
  readingTime: d.readingTime ?? 1,
  coverUrl: d.coverMedia?.url ?? null, 
  coverAlt: d.coverMedia?.alt || d.title,
});
export async function getPosts(limit = 50): Promise<PubPost[]> {
  await db();
  return (await Post.find({ status: "published" }).sort({ publishedAt: -1 }).limit(limit).populate("coverMedia").lean()).map(shape);
}
export async function getPost(slug: string): Promise<PubPost | null> {
  await db();
  const d = await Post.findOne({ slug, status: "published" }).populate("coverMedia").lean();
  return d ? shape(d) : null;
}
