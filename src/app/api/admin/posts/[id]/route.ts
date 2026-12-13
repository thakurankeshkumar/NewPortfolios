import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import sanitizeHtml from "sanitize-html";
import { z } from "zod";
import { db } from "@/lib/db";
import { Post } from "@/models";

const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const schema = z.object({
  title: z.string().trim().min(1).max(140),
  slug: z.string().trim().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  excerpt: z.string().trim().max(300),
  tags: z.array(z.string().trim().min(1).max(30)).max(8),
  status: z.enum(["draft", "published"]),
  coverMedia: z.string().regex(/^[a-f\d]{24}$/i).nullable(),
  bodyHtml: z.string().max(200000),
}).partial().strict();

const clean = (h: string) =>
  sanitizeHtml(h, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "h3"]),
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "title"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a",
        {
          rel: "noopener noreferrer",
          target: "_blank"
        }
      )
    },
  });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That post doesn't exist.", 404);
  }
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) {
    return bad(`Check this field: ${p.error.issues[0]?.path.join(".") ?? ""}. ${p.error.issues[0]?.message ?? ""}`);
  }
  await db();
  const cur = await Post.findById(params.id).lean<any>();
  if (!cur) {
    return bad("That post no longer exists.", 404);
  }
  const set: Record<string, unknown> = { ...p.data };
  if (typeof p.data.bodyHtml === "string") {
    set.bodyHtml = clean(p.data.bodyHtml);
  }
  const next = { ...cur, ...set } as Record<string, any>;
  const words = sanitizeHtml(String(next.bodyHtml ?? ""), { allowedTags: [] }).trim().split(/\s+/).filter(Boolean).length;
  set.readingTime = Math.max(1, Math.ceil(words / 200));
  if (next.status === "published") {
    const miss = [!String(next.excerpt).trim() && "an excerpt", words === 0 && "some body text"].filter(Boolean);
    if (miss.length) return bad(`To publish this post, add ${miss.join(" and ")}.`);
    if (!cur.publishedAt) {
      set.publishedAt = new Date();
    }
  }
  try {
    await Post.findByIdAndUpdate(params.id, { $set: set });
    return NextResponse.json({
      ok: true
    });
  } catch (e) {
    return (e as { code?: number }).code === 11000 ? bad("That URL slug is already used by another post.", 409) : bad("Couldn't save the post. Try again.", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That post doesn't exist.", 404);
  }
  await db();
  return (await Post.findByIdAndDelete(params.id)) ? NextResponse.json({ ok: true }) : bad("That post no longer exists.", 404);
}
