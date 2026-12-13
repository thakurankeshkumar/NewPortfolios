"use client";
import { ArrayEditor, Area, Check, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import type { SiteSettings } from "@/lib/settings";

type V = SiteSettings["services"];
export default function ServicesForm({ initial }: { initial: { services: V } }) {
  const { v, set, bar, node } = useSettingsForm(initial);
  const s = v.services, up = (p: Partial<V>) => set("services", p);
  return (
    <div className="apage form services-studio">
      <PageHead title="Services" hint="Turn the whole page on or off in Settings.">{bar}</PageHead>
      <div className="services-overview">
        <span className="kicker">SERVICES STUDIO</span>
        <strong>Make the offer easy to understand.</strong>
        <span className="muted">Keep each service focused, scannable, and useful for a prospective client.</span>
      </div>
      <section className="settings-section">
        <div className="settings-section-head">
          <div>
            <span className="kicker">PAGE INTRO</span>
            <h2 className="serif">Positioning</h2>
          </div>
          <span className="section-index">01</span>
        </div>
        <Area label="Intro" rows={3} value={s.intro} onChange={(x) => up({ intro: x })} />
        <Check label="Show prices (off shows “Get a quote”)" checked={s.showPrices} onChange={(x) => up({ showPrices: x })} />

      </section>
      <section className="settings-section">
        <div className="settings-section-head">
          <div>
            <span className="kicker">OFFER DESIGN</span>
            <h2 className="serif">Services</h2>
          </div>
          <span className="section-index">02</span>
        </div>
        <ArrayEditor items={s.items} noun="service" blank={{ title: "", promise: "", bullets: "", timeline: "", price: "", active: true }} onChange={(items) => up({ items })}
          render={(i, u) => (<><Text label="Title" value={i.title} onChange={(x) => u({ title: x })} />
            <Text label="One-line promise" value={i.promise} onChange={(x) => u({ promise: x })} />
            <Area label="What you get (one per line)" rows={3} value={i.bullets} onChange={(x) => u({ bullets: x })} />
            <div className="two">
              <Text label="Typical timeline" value={i.timeline} onChange={(x) => u({ timeline: x })} />
              <Text label="From price (e.g. ₹15,000)" value={i.price} onChange={(x) => u({ price: x })} />
            </div>
            <Check label="Show on the site" checked={i.active} onChange={(x) => u({ active: x })} /></>)} />
      </section>
      <section className="settings-section">
        <div className="settings-section-head"><div>
          <span className="kicker">DELIVERY</span>
          <h2 className="serif">How I work</h2>
        </div>
          <span className="section-index">03</span>
        </div>
        <ArrayEditor items={s.steps} noun="step" blank={{ title: "", text: "" }} onChange={(steps) => up({ steps })}
          render={(t, u) => (<div className="two">
            <Text label="Step" value={t.title} onChange={(x) => u({ title: x })} />
            <Text label="Description" value={t.text} onChange={(x) => u({ text: x })} /></div>)} />
      </section>
      <section className="settings-section">
        <div className="settings-section-head"><div>
          <span className="kicker">OBJECTIONS</span>
          <h2 className="serif">Questions</h2>
        </div>
          <span className="section-index">04</span>
        </div>
        <ArrayEditor items={s.faqs} noun="question" blank={{ q: "", a: "" }} onChange={(faqs) => up({ faqs })}
          render={(f, u) => (<>
            <Text label="Question" value={f.q} onChange={(x) => u({ q: x })} />
            <Area label="Answer" rows={3} value={f.a} onChange={(x) => u({ a: x })} /></>)} />
      </section>
      {node}
    </div>
  );
}
