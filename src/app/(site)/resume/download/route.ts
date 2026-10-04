import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Settings } from "@/models";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await db();
  const s = await Settings.findOneAndUpdate({ key: "main" }, { $inc: { resumeDownloads: 1 } }).select("resume").lean<{ resume?: { pdfUrl?: string } }>();
  const url = s?.resume?.pdfUrl;
  return NextResponse.redirect(url && /^https?:\/\//.test(url) ? url : new URL("/resume", req.url));
}
