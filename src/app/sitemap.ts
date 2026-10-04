import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/settings";
import { getPublished } from "@/lib/projects";
import { getPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const s = await getSettings();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/work`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.8 },
  ];
  if (s.sections.resume !== false) entries.push({ url: `${base}/resume`, changeFrequency: "monthly", priority: 0.6 });
  if (s.sections.services !== false && s.services.items.some((x) => x.active)) entries.push({ url: `${base}/services`, changeFrequency: "monthly", priority: 0.75 });
  if (s.sections.writing !== false) {
    entries.push({ url: `${base}/writing`, changeFrequency: "weekly", priority: 0.7 });
    entries.push(...(await getPosts()).map((p) => ({ url: `${base}/writing/${p.slug}`, lastModified: new Date(p.publishedAt), changeFrequency: "monthly" as const, priority: 0.65 })));
  }
  if (s.sections.content !== false && s.content.items.some((x) => x.visible)) entries.push({ url: `${base}/content`, changeFrequency: "weekly", priority: 0.5 });
  entries.push(...(await getPublished()).map((p) => ({ url: `${base}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: p.featured ? 0.85 : 0.7 })));
  return entries;
}
