import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { db } from "@/lib/db";
import { Message } from "@/models";

const patch = z.object({
  isRead: z.boolean(),
  isStarred: z.boolean(),
  isArchived: z.boolean(),
  status: z.enum(["new", "in-progress", "done"]),
  note: z.string().max(2000)
}).partial().strict();
const bad = (
  error: string,
  status: number
) => NextResponse.json({
  ok: false,
  error
}, { status });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That message doesn't exist.", 404);
  }
  const p = patch.safeParse(await req.json().catch(() => null));
  if (!p.success) {
    return bad("Those changes aren't valid.", 400);
  }
  await db();
  const m = await Message.findOneAndUpdate({ _id: params.id, deletedAt: null }, { $set: p.data }, { new: true });
  return m ? NextResponse.json({ ok: true }) : bad("That message no longer exists.", 404);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!isValidObjectId(params.id)) {
    return bad("That message doesn't exist.", 404);
  }
  await db();
  const m = await Message.findOneAndUpdate({ _id: params.id, deletedAt: null }, { $set: { deletedAt: new Date() } });
  return m ? NextResponse.json({ ok: true }) : bad("That message no longer exists.", 404);
}
