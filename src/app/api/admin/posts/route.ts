import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Post } from "@/models";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "post";

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => ({}))) as { title?: unknown };
  const title = (typeof b.title === "string" ? b.title.trim().slice(0, 140) : "") || "Untitled post";
  await db();
  let slug = slugify(title);
  if (await Post.exists({ slug })) slug += "-" + Math.random().toString(36).slice(2, 6);
  const p = await Post.create({ title, slug });
  return NextResponse.json({ ok: true, id: String(p._id) });
}
