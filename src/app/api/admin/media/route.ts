import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { cloudName } from "@/lib/cloudinary";
import { listMedia } from "@/lib/media";
import { Media } from "@/models";

const reg = z.object({
  publicId: z.string().startsWith("portfolio/").max(200),
  url: z.string().url().max(500),
  width: z.number().int().nonnegative(),
  height: z.number().int().nonnegative(),
  format: z.string().max(10),
  bytes: z.number().int().nonnegative(),
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  folder: z.enum(["projects", "site", "misc"]),
  alt: z.string().max(200),
});

export async function GET(req: NextRequest) {
  try {
    await db();
    const hash = req.nextUrl.searchParams.get("hash");
    return NextResponse.json({
      ok: true,
      items: await listMedia(hash ? { hash } : {})
    });
  } catch {
    return NextResponse.json({
      ok: false,
      error: "Couldn't load your media library. Reload and try again."
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const p = reg.safeParse(await req.json().catch(() => null));
  if (!p.success || !p.data.url.startsWith(`https://res.cloudinary.com/${cloudName()}/`))
    return NextResponse.json({
      ok: false,
      error: "That upload couldn't be verified."
    }, { status: 400 });
  await db();
  try {
    const d = await Media.create(p.data);
    const [item] = await listMedia({ _id: d._id });
    return NextResponse.json({
      ok: true,
      item
    });
  } catch {
    return NextResponse.json({
      ok: false,
      error: "Couldn't save the image to your library."
    }, {
      status: 500
    });
  }
}
