import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { GATE, SESSION, cookieOpts, signToken, verifyToken } from "@/lib/auth";
import { allow } from "@/lib/rate";
import { AdminUser } from "@/models";

export async function POST(req: NextRequest) {
  if (!(await verifyToken(req.cookies.get(GATE)?.value))) {
    return new NextResponse(null, { status: 404 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const k = createHash("sha256").update(ip + (process.env.JWT_SECRET ?? "")).digest("hex").slice(0, 32);
  if (!allow(`login:${k}`)) {
    return NextResponse.json({
      ok: false,
      error: "Too many attempts. Wait 10 minutes and try again."
    },
      { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { username?: unknown; password?: unknown };
  await db();
  const u = await AdminUser.findOne({
    username: String(body.username ?? "")
  }).lean<{
    _id: unknown;
    passwordHash: string
  }>();
  const ok = u ? await bcrypt.compare(String(body.password ?? ""), u.passwordHash) : false;
  if (!u || !ok) {
    return NextResponse.json({ ok: false, error: "Wrong username or password." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION, await signToken(String(u._id), "12h"), cookieOpts(60 * 60 * 12));
  res.cookies.delete(GATE);
  return res;
}
