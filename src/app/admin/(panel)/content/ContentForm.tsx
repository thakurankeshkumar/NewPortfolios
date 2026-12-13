"use client";
import { useState } from "react";
import { ArrayEditor, Area, Check, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import MediaLibrary from "@/components/MediaLibrary";
import { optimize } from "@/lib/img";
import type { SiteSettings } from "@/lib/settings";

type V = SiteSettings["content"];
export default function ContentForm({ initial, thumbs }: { initial: { content: V }; thumbs: Record<string, string> }) {
  const { v, set, bar, node } = useSettingsForm(initial);
  const [urls, setUrls] = useState(thumbs);
  const [pick, setPick] = useState<null | ((id: string) => void)>(null);
  const c = v.content, up = (p: Partial<V>) => set("content", p);
  return (
    <div className="apage form">
      <PageHead title="Content" hint="Links to your videos and posts. The page stays hidden until one entry is visible.">{bar}</PageHead>
      <Area label="Intro" rows={2} value={c.intro} onChange={(x) => up({ intro: x })} />
      <ArrayEditor items={c.items} noun="entry" blank={{
        title: "",
        url: "",
        platform: "",
        kind: "video" as const,
        duration: "",
        thumbId: "",
        note: "",
        date: "",
        visible: true
      }} onChange={(items) => up({ items })}
        render={(i, u) => (
          <>
            <Text label="Title" value={i.title} onChange={(x) => u({ title: x })} />
            <div className="two">
              <Text label="Link" value={i.url} placeholder="https://" onChange={(x) => u({ url: x })} />
              <Text label="Platform (YouTube, Instagram…)" value={i.platform} onChange={(x) => u({ platform: x })} />
            </div>
            <div className="two">
              <Text label="Format (video, short, reel, post)" value={i.kind || "video"} onChange={(x) => u({ kind: (x || "video") as V["items"][number]["kind"] })} />
              <Text label="Duration (optional)" value={i.duration || ""} placeholder="00:42" onChange={(x) => u({ duration: x })} />
            </div>
            <div className="two">
              <Text label="Date" type="date" value={i.date} onChange={(x) => u({ date: x })} />
              <Text label="Note (optional)" value={i.note} onChange={(x) => u({ note: x })} />
            </div>
            <div className="acts">
              {urls[i.thumbId] &&
                /* eslint-disable-next-line @next/next/no-img-element */
                <img className="thumb" src={optimize(urls[i.thumbId], 300)} alt="" />}
              <button type="button" className="btn" onClick={() => setPick(() => (id: string) => u({ thumbId: id }))}>{i.thumbId ? "Change thumbnail" : "Choose thumbnail"}
              </button>
            </div>
            <Check label="Show on the site" checked={i.visible} onChange={(x) => u({ visible: x })} />
          </>
        )} />
      {pick && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose a thumbnail">
          <div className="modalin">
            <MediaLibrary mode="pick" onClose={() => setPick(null)} onPick={(it) => { setUrls((m) => ({ ...m, [it[0].id]: it[0].url })); pick(it[0].id); setPick(null); }} />
          </div>
        </div>
      )}
      {node}
    </div>
  );
}
