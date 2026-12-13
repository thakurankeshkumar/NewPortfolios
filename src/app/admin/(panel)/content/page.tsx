import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";
import { Media } from "@/models";
import ContentForm from "./ContentForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Content" };

export default async function Page() {
  const s = await getSettings();
  await db();
  const ids = s.content.items.map((i) => i.thumbId).filter((x) => /^[a-f\d]{24}$/i.test(x));
  const media = await Media.find({
    _id: {
      $in: ids
    }
  }).lean<{
    _id: unknown;
    url: string
  }[]>();
  return <ContentForm initial={{
    content: s.content
  }}
    thumbs={
      Object.fromEntries(media.map((m) => [String(m._id), m.url]))
    } />;
}
