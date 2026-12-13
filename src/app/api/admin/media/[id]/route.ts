import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { db } from "@/lib/db";
import { destroyAsset } from "@/lib/cloudinary";
import { listMedia } from "@/lib/media";
import { Media } from "@/models";

const bad = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });
const patch = z.object({
  alt: z.string().trim().min(1, "Alt text is required").max(200),
  caption: z.string().trim().max(300)
}).partial().strict();

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) return bad("That image doesn't exist.", 404);
  const p = patch.safeParse(await req.json().catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Those media changes are not valid.", 400);
  await db();
  return (await Media.findByIdAndUpdate(params.id, { $set: p.data })) ? NextResponse.json({ ok: true }) : bad("That image no longer exists.", 404);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That image doesn't exist.", 404);
  }
  await db();
  const m = await Media.findById(params.id);
  if (!m) {
    return bad("That image no longer exists.", 404);
  }
  const [item] = await listMedia({ _id: m._id });
  if (item?.usedIn.length) {
    return bad(`This image is used in: ${item.usedIn.join(", ")}. Replace it there first.`, 409);
  }
  try {
    if (!m.publicId.startsWith("seed/") && !(await destroyAsset(m.publicId))) {
      return bad("Cloudinary couldn't delete the file. Try again.", 502);
    }
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Cloudinary couldn't delete the file. Try again.", 502);
  }
  await m.deleteOne();
  return NextResponse.json({ ok: true });
}
