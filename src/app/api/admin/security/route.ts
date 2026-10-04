import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { SESSION, verifyToken } from "@/lib/auth";
import { AdminUser, Settings } from "@/models";

const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const tok = await verifyToken(cookies().get(SESSION)?.value);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string) : "");
  await db();
  const u = tok?.sub ? await AdminUser.findById(tok.sub) : null;
  if (!u) return bad("Your session expired. Sign in again.", 401);
  if (!(await bcrypt.compare(str("currentPassword"), u.passwordHash))) return bad("Your current password is wrong.", 403);
  const user = str("username").trim(), pw = str("newPassword"), code = str("newSecretCode");
  if (!user && !pw && !code) return bad("Enter something to change.");
  if (user) {
    if (user.length < 3 || user.length > 40) return bad("Username must be 3 to 40 characters.");
    if (user !== u.username && (await AdminUser.exists({ username: user }))) return bad("That username is taken.", 409);
    u.username = user;
  }
  if (pw) {
    if (pw.length < 10) return bad("The new password must be at least 10 characters.");
    u.passwordHash = await bcrypt.hash(pw, 12);
  }
  await u.save();
  if (code) {
    if (code.length < 6) return bad("The secret code must be at least 6 characters.");
    await Settings.findOneAndUpdate({ key: "main" }, { $set: { secretCodeHash: await bcrypt.hash(code, 12) } }, { upsert: true });
  }
  return NextResponse.json({ ok: true });
}
