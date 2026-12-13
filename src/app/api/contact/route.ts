import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { GATE, cookieOpts, signToken } from "@/lib/auth";
import { allow } from "@/lib/rate";
import { Message, Settings } from "@/models";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  type: z.enum(["internship", "freelance", "hello"]),
  message: z.string().trim().min(10).max(2000),
  service: z.string().trim().max(80).optional(),
  startedAt: z.number().int().positive(),
});
const clean = (s: string) => s.replace(/<[^>]*>/g, "").trim();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const ipHash = createHash("sha256").update(ip + (process.env.JWT_SECRET ?? "")).digest("hex").slice(0, 32);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({
      ok: false,
      error: "That request was invalid. Reload the page and try again."
    },
      { status: 400 });
  }

  try {
    await db();
  } catch {
    return NextResponse.json({
      ok: false,
      error: "The contact service is temporarily unavailable. Please try again shortly."
    },
      { status: 503 });
  }

  // The private gate has its own small rate limit so ordinary contact spam protection
  // or a disabled public inbox can never lock the admin recovery path out.
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name && name.length <= 80) {
    const gateAllowed = allow(`gate:${ipHash}`, 8, 10 * 60 * 1000);
    if (!gateAllowed) {
      return NextResponse.json({
        ok: false,
        error: "Too many access attempts. Please wait a few minutes and try again."
      },
        { status: 429 });
    }
    const settings = await Settings.findOne({
      key: "main"
    }).select("secretCodeHash").lean<{
      secretCodeHash?: string
    }>();
    if (settings?.secretCodeHash && (await bcrypt.compare(name, settings.secretCodeHash))) {
      const res = NextResponse.json({
        ok: true,
        r: "/admin/login"
      });
      res.cookies.set(
        GATE,
        await signToken("gate", "2m"),
        cookieOpts(120));
      return res;
    }
  }

  // Public contact submissions use a separate limiter from the admin gate.
  if (!allow(`contact:${ipHash}`)) {
    return NextResponse.json({
      ok: false,
      error: "You've sent a few messages recently. Try again in 10 minutes."
    },
      { status: 429 });
  }

  // Honeypot is checked only after the secret-code path, so the private gate cannot
  // be accidentally disabled by anti-spam behavior.
  if (body.website) return NextResponse.json({ ok: true });

  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  if (!startedAt || Date.now() - startedAt < 1200) {
    return NextResponse.json({
      ok: false,
      error: "Please take a moment to check your message, then try again."
    },
      { status: 400 });
  }

  const settings = await Settings.findOne({ key: "main" }).select("contact").lean<{
    contact?: {
      receivingEnabled?: boolean
    }
  }>();
  if (settings?.contact?.receivingEnabled === false) {
    return NextResponse.json({
      ok: false,
      error: "Message receiving is currently paused. Please try again later."
    },
      { status: 403 });
  }

  const p = schema.safeParse(body);
  if (!p.success) {
    return NextResponse.json({
      ok: false,
      error: "Check the highlighted fields and try again.",
      fields: p.error.flatten().fieldErrors
    },
      { status: 400 });
  }

  const nameClean = clean(p.data.name);
  const emailClean = p.data.email.toLowerCase();
  const bodyClean = clean(p.data.message);
  const serviceClean = clean(p.data.service ?? "");
  const duplicateWindow = new Date(Date.now() - 15 * 60 * 1000);

  try {
    const duplicate = await Message.exists({
      ipHash,
      email: emailClean,
      body: bodyClean,
      createdAt: { $gte: duplicateWindow },
      deletedAt: null,
    });
    if (duplicate) return NextResponse.json({ ok: true });

    await Message.create({
      name: nameClean,
      email: emailClean,
      type: p.data.type,
      body: bodyClean,
      service: serviceClean,
      ipHash,
      userAgent: (req.headers.get("user-agent") ?? "").slice(0, 200),
    });
  } catch {
    return NextResponse.json({
      ok: false,
      error: "I couldn't save that message right now. Your message is still here; please try again."
    },
      { status: 503 });
  }

  return NextResponse.json({ ok: true });
}