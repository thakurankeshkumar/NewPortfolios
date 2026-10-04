import { NextResponse } from "next/server";
import { SESSION } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION);
  return res;
}
