"use client";
import { Area, Check, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import type { SiteSettings } from "@/lib/settings";

type S = { hero: SiteSettings["hero"]; home: SiteSettings["home"]; currently: SiteSettings["currently"] };
const BLOCKS: [keyof SiteSettings["home"]["blocks"], string][] = [["work", "Selected work (featured projects)"], ["services", "What I can build"], ["about", "About, short"], ["currently", "Currently strip"], ["writing", "Latest writing"], ["cta", "Closing call to action"]];

export default function HomeForm({ initial }: { initial: S }) {
  const { v, set, bar, node } = useSettingsForm<S>(initial);
  return (
    <div className="apage form">
      <PageHead title="Home page" hint="Everything on the home page. Featured projects are chosen in Projects.">{bar}</PageHead>
      <h2 className="serif sub">Hero</h2>
      <Text label="Headline" value={v.hero.headline} onChange={(x) => set("hero", { headline: x })} hint="Put *asterisks* around the word to underline." />
      <Area label="Intro" rows={3} value={v.hero.intro} onChange={(x) => set("hero", { intro: x })} />
      <div className="two">
        <Text label="Location" value={v.hero.location} onChange={(x) => set("hero", { location: x })} /><Text label="Availability (next to the time)" value={v.hero.availability} onChange={(x) => set("hero", { availability: x })} /></div>
      <Text label="Footer status line" value={v.hero.status} onChange={(x) => set("hero", { status: x })} />
      <h2 className="serif sub">Sections on the home page</h2>
      <div className="checks">{BLOCKS.map(([k, label]) => <Check key={k} label={label} checked={v.home.blocks[k]} onChange={(x) => set("home", { blocks: { ...v.home.blocks, [k]: x } })} />)}</div>
      <Area label="About, short (3 to 4 sentences)" value={v.home.aboutShort} onChange={(x) => set("home", { aboutShort: x })} />
      <Text label="Closing line" value={v.home.ctaLine} onChange={(x) => set("home", { ctaLine: x })} />
      <Text label="Reply-time promise" value={v.home.replyTime} onChange={(x) => set("home", { replyTime: x })} />
      <h2 className="serif sub">Currently</h2>
      <Text label="Building" value={v.currently.building} onChange={(x) => set("currently", { building: x })} />
      <Text label="Learning" value={v.currently.learning} onChange={(x) => set("currently", { learning: x })} />
      <Text label="Reading" value={v.currently.reading} onChange={(x) => set("currently", { reading: x })} />
      {node}
    </div>
  );
}
