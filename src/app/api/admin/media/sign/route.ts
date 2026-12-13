import { NextRequest, NextResponse } from "next/server";
import { signUpload } from "@/lib/cloudinary";

const FOLDERS = ["projects", "site", "misc"];

export async function POST(req: NextRequest) {
  const { folder } = (await req.json().catch(() => ({}))) as { folder?: string };
  if (!folder || !FOLDERS.includes(folder)) {
    return NextResponse.json({
      ok: false,
      error: "Choose a folder for this upload."
    },
      { status: 400 });
  }
  try {
    return NextResponse.json({
      ok: true,
      ...signUpload(`portfolio/${folder}`)
    });
  } catch (e) {
    return NextResponse.json({
      ok: false,
      error: e instanceof Error ? e.message : "Couldn't prepare the upload."
    },
      { status: 500 });
  }
}
