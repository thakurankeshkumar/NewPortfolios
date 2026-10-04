import { db } from "@/lib/db";
import { Message } from "@/models";
import InboxClient, { Msg } from "./InboxClient";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  await db();
  const docs = await Message.find({ deletedAt: null }).sort({ createdAt: -1 }).limit(200).lean();
  const items: Msg[] = docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    type: d.type,
    body: d.body,
    service: d.service ?? "",
    status: d.status,
    isRead: d.isRead,
    isStarred: d.isStarred,
    isArchived: d.isArchived,
    createdAt: new Date(d.createdAt).toISOString(),
  }));
  return <InboxClient initial={items} />;
}
