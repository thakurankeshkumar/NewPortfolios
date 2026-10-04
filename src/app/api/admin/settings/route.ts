import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { Settings } from "@/models";

const s = (n = 300) => z.string().max(n);
const url = z.string().max(400).refine((v) => !v || /^https?:\/\//.test(v), "Links must start with http:// or https://");
const arr = <T extends z.ZodTypeAny>(t: T, n = 30) => z.array(t).max(n);
const schemas = {
  siteName: s(60).min(1),
  seo: z.object({ description: s(300) }).strict(),
  maintenance: z.object({ enabled: z.boolean(), message: s(300) }).strict(),
  contact: z.object({ receivingEnabled: z.boolean() }).strict(),
  sections: z.object({ resume: z.boolean(), services: z.boolean(), writing: z.boolean(), content: z.boolean() }).strict(),
  hero: z.object({ headline: s(200).min(1), intro: s(500), location: s(80), availability: s(80), status: s(120) }).strict(),
  home: z.object({ blocks: z.object({ work: z.boolean(), services: z.boolean(), about: z.boolean(), currently: z.boolean(), writing: z.boolean(), cta: z.boolean() }).strict(), aboutShort: s(800), ctaLine: s(200), replyTime: s(120) }).strict(),
  currently: z.object({ building: s(160), learning: s(160), reading: s(160), updatedAt: s(40) }).strict(),
  socials: z.object({ email: s(120), github: url, linkedin: url, x: url }).strict(),
  about: z.object({ intro: s(1500), story: s(6000), beyond: s(1500), learning: s(300), stack: arr(z.object({ label: s(60), items: s(300) })), timeline: arr(z.object({ year: s(20), title: s(120), text: s(400) }), 40) }).strict(),
  services: z.object({ intro: s(600), showPrices: z.boolean(), items: arr(z.object({ title: s(80), promise: s(200), bullets: s(800), timeline: s(80), price: s(40), active: z.boolean() }), 12), steps: arr(z.object({ title: s(60), text: s(300) }), 8), faqs: arr(z.object({ q: s(200), a: s(800) }), 12) }).strict(),
  resume: z.object({
    role: s(160), pdfUrl: url, updatedAt: s(40), achievements: s(1500),
    skills: arr(z.object({ label: s(60), items: s(300) })),
    education: arr(z.object({ school: s(120), degree: s(160), period: s(60), notes: s(400) })),
    experience: arr(z.object({ org: s(120), role: s(120), period: s(60), bullets: s(1200) })),
    projects: arr(z.object({ title: s(120), stack: s(200), bullets: s(1200), link: url })),
  }).strict(),
  content: z.object({ intro: s(500), items: arr(z.object({ title: s(120), url: url, platform: s(40), thumbId: s(30), note: s(300), date: s(20), visible: z.boolean() }), 60) }).strict(),
};

export async function PATCH(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false, error: "Nothing to save." }, { status: 400 });
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    const sch = (schemas as Record<string, z.ZodTypeAny>)[k];
    if (!sch) return NextResponse.json({ ok: false, error: `Unknown setting: ${k}.` }, { status: 400 });
    const p = sch.safeParse(v);
    if (!p.success) {
      const i = p.error.issues[0];
      return NextResponse.json({ ok: false, error: `Check ${[k, ...i.path].join(" › ")}: ${i.message}` }, { status: 400 });
    }
    set[k] = p.data;
  }
  const now = new Date().toISOString().slice(0, 10);
  if (set.currently) (set.currently as Record<string, string>).updatedAt = now;
  if (set.resume) (set.resume as Record<string, string>).updatedAt = now;
  await db();
  await Settings.findOneAndUpdate({ key: "main" }, { $set: set }, { upsert: true });
  revalidateTag("settings");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
