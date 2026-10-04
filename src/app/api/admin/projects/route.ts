import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Project } from "@/models";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "project";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { title?: unknown };
  const title = (typeof body.title === "string" ? body.title.trim().slice(0, 120) : "") || "Untitled project";
  await db();
  let slug = slugify(title);
  if (await Project.exists({ slug })) slug += "-" + Math.random().toString(36).slice(2, 6);
  const p = await Project.create({ title, slug });
  return NextResponse.json({ ok: true, id: String(p._id) });
}
