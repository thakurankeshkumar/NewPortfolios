import { db } from "@/lib/db";
import { Post } from "@/models";
import WritingClient, { Row } from "./WritingClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Writing" };

export default async function Page() {
  await db();
  const docs = await Post.find({}).sort({ updatedAt: -1 }).lean();
  const rows: Row[] = docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    status: d.status,
    tags: d.tags ?? [],
    updatedAt: new Date(d.updatedAt).toISOString()
  }));
  return <WritingClient initial={rows} />;
}
