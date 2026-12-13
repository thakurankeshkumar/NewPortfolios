import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { db } from "@/lib/db";
import { Project } from "@/models";

const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const oid = z.string().regex(/^[a-f\d]{24}$/i);
const url = z.string().trim().max(300).refine((v) => !v || /^https?:\/\//.test(v), "Links must start with http:// or https://");
const long = z.string().max(8000);
const schema = z
  .object({
    title: z.string().trim().min(1).max(120),
    slug: z.string().trim().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    summary: z.string().trim().max(200),
    type: z.enum(["full-stack", "frontend", "tool", "experiment"]),
    year: z.number().int().min(2000).max(2100),
    status: z.enum(["draft", "published"]),
    featured: z.boolean(),
    liveUrl: url, githubUrl: url,
    role: z.string().trim().max(100), timeline: z.string().trim().max(100),
    stack: z.array(z.string().trim().min(1).max(30)).max(20),
    coverMedia: oid.nullable(), gallery: z.array(oid).max(12),
    problem: long,
    built: long,
    howItWorks: long,
    challenges: long,
    result: long,
  })
  .partial()
  .strict();

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That project doesn't exist.", 404);
  }
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) {
    return bad(p.error.issues[0]?.message ? `Check this field: ${p.error.issues[0].path.join(".")}. ${p.error.issues[0].message}` : "Some fields aren't valid.");
  }
  await db();
  const cur = await Project.findById(params.id).lean();
  if (!cur) {
    return bad("That project no longer exists.", 404);
  }
  const set: Record<string, unknown> = { ...p.data };
  const next = { ...cur, ...set } as Record<string, any>;

  // eslint-disable-line @typescript-eslint/no-explicit-any

  if (next.status === "draft") {
    set.featured = false;
    next.featured = false;
  }
  if (next.status === "published" || next.featured) {
    const miss = [!next.coverMedia && "a cover image", !String(next.summary).trim() && "a one-line summary", !String(next.problem).trim() && "the problem section"].filter(Boolean);
    if (miss.length) return bad(`To publish or feature this project, add ${miss.join(", ")}.`);
  }
  if (next.featured && (await Project.countDocuments({
    featured: true,
    _id: { $ne: params.id }
  })) >= 4)
    return bad("Home shows up to 4 featured projects. Unfeature another one first.", 409);
  try {
    await Project.findByIdAndUpdate(params.id, { $set: set });
    return NextResponse.json({
      ok: true,
      featured: !!next.featured
    });
  } catch (e) {
    return (e as { code?: number }).code === 11000 ? bad("That URL slug is already used by another project.", 409) : bad("Couldn't save the project. Try again.", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That project doesn't exist.", 404);
  }
  await db();
  return (await Project.findByIdAndDelete(params.id)) ? NextResponse.json({ ok: true }) : bad("That project no longer exists.", 404);
}
