import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SESSION, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { Message } from "@/models";
import { getSettings } from "@/lib/settings";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio", robots: { index: false, follow: false } };

export default async function Panel({ children }: { children: React.ReactNode }) {
  if (!(await verifyToken(cookies().get(SESSION)?.value))) notFound();
  await db();
  const [unread, s] = await Promise.all([
    Message.countDocuments({ deletedAt: null, isRead: false, isArchived: false }),
    getSettings(),
  ]);
  return <AdminShell unread={unread} siteName={s.siteName}>{children}</AdminShell>;
}
