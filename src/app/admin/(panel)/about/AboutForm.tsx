"use client";
import { ArrayEditor, Area, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import type { SiteSettings } from "@/lib/settings";

export default function AboutForm({ initial }: { initial: { about: SiteSettings["about"] } }) {
  const { v, set, bar, node } = useSettingsForm(initial);
  const a = v.about, up = (p: Partial<SiteSettings["about"]>) => set("about", p);
  return (
    <div className="apage form">
      <PageHead title="About page" hint="Write in the first person. Empty sections don't appear on the site.">
        {bar}
      </PageHead>
      <Text label="Opening statement" value={a.intro} onChange={(x) => up({ intro: x })} />
      <Area label="My story" rows={8} value={a.story} onChange={(x) => up({ story: x })}
        hint="A blank line starts a new paragraph." />
      <h2 className="serif sub">Timeline</h2>
      <ArrayEditor items={a.timeline} noun="milestone" blank={{
        year: "",
        title: "",
        text: ""
      }} onChange={(timeline) => up({ timeline })}
        render={(t, u) => (<><div className="two">
          <Text label="Year" value={t.year} onChange={(x) => u({ year: x })} />
          <Text label="Title" value={t.title} onChange={(x) => u({ title: x })} />
        </div>
          <Text label="One line" value={t.text} onChange={(x) => u({ text: x })} /></>)} />
      <h2 className="serif sub">What I work with</h2>
      <ArrayEditor items={a.stack} noun="group" blank={{ label: "", items: "" }}
        onChange={(stack) => up({ stack })}
        render={(g, u) => (<div className="two">
          <Text label="Group (Frontend, Backend…)" value={g.label} onChange={(x) => u({ label: x })} />
          <Text label="Items, comma-separated" value={g.items} onChange={(x) => u({ items: x })} />
        </div>)} />
      <Text label="Currently learning" value={a.learning} onChange={(x) => up({ learning: x })} />
      <Area label="Beyond code" value={a.beyond} onChange={(x) => up({ beyond: x })} />
      {node}
    </div>
  );
}
