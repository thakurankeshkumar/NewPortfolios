import { Media, Post, Project, Settings } from "@/models";
import type { MediaItem } from "./img";

export async function listMedia(filter: Record<string, unknown> = {}): Promise<MediaItem[]> {
  const [docs, projects, posts, st] = await Promise.all([
    Media.find({ status: { $ne: "trashed" }, ...filter }).sort({ createdAt: -1 }).limit(500).lean(),
    Project.find({}).select("title coverMedia gallery").lean(),
    Post.find({}).select("title coverMedia").lean(),
    Settings.findOne({ key: "main" }).select("content").lean<{ content?: { items?: { title: string; thumbId?: string }[] } }>(),
  ]);
  const used = new Map<string, string[]>();
  for (const p of projects) {
    const ids = new Set([p.coverMedia, ...(p.gallery ?? [])].filter(Boolean).map(String));
    ids.forEach((id) => used.set(id, [...(used.get(id) ?? []), p.title]));
  }
  for (const p of posts) {
    if (p.coverMedia) used.set(String(p.coverMedia), [...(used.get(String(p.coverMedia)) ?? []), `Post: ${p.title}`]);
  }
  for (const c of st?.content?.items ?? []) {
    if (c.thumbId) used.set(c.thumbId, [...(used.get(c.thumbId) ?? []), `Content: ${c.title}`]);
  }
  return docs.map((d) => ({
    id: String(d._id),
    url: d.url,
    publicId: d.publicId,
    width: d.width ?? 0,
    height: d.height ?? 0,
    bytes: d.bytes ?? 0,
    alt: d.alt ?? "",
    caption: d.caption ?? "",
    folder: d.folder ?? "projects",
    usedIn: used.get(String(d._id)) ?? [],
  }));
}
