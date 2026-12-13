import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { db } from "@/lib/db";
import { Post } from "@/models";
import PostForm, { PState } from "./PostForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit post" };

export default async function Page({ params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) notFound();
  await db();
  const d: any = await Post.findById(params.id).populate("coverMedia").lean(); // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!d) notFound();
  const m = d.coverMedia;
  const initial: PState = {
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    excerpt: d.excerpt ?? "",
    tags: (d.tags ?? []).join(", "),
    status: d.status,
    bodyHtml: d.bodyHtml ?? "",
    cover: m?.url ? {
      id: String(m._id),
      url: m.url,
      alt: m.alt ?? ""
    } : null,
  };
  return <PostForm initial={initial} />;
}
