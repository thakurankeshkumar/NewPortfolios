"use client";
import { ArrayEditor, Area, PageHead, Text, useSettingsForm } from "@/components/admin-ui";
import type { SiteSettings } from "@/lib/settings";

type R = SiteSettings["resume"];
export default function ResumeForm({ initial, downloads }: { initial: { resume: R }; downloads: number }) {
  const { v, set, bar, node } = useSettingsForm(initial);
  const r = v.resume, up = (p: Partial<R>) => set("resume", p);
  return (
    <div className="apage form">
      <PageHead title="Resume" hint={`Downloads so far: ${downloads}. Empty sections are hidden on the site.`}>{bar}</PageHead>
      <Text label="Role line under your name" value={r.role} onChange={(x) => up({ role: x })} />
      <Text label="PDF link (Drive, Cloudinary or your own host)" value={r.pdfUrl} placeholder="https://" onChange={(x) => up({ pdfUrl: x })} hint="Visitors download through your site, so downloads are counted. Update the PDF after you change the details below." />
      <h2 className="serif sub">Education</h2>
      <ArrayEditor items={r.education} noun="entry" blank={{ school: "", degree: "", period: "", notes: "" }} onChange={(education) => up({ education })}
        render={(e, u) => (
          <>
            <div className="two">
              <Text label="School" value={e.school} onChange={(x) => u({ school: x })} />
              <Text label="Period" value={e.period} onChange={(x) => u({ period: x })} />
            </div>
            <Text label="Degree" value={e.degree} onChange={(x) => u({ degree: x })} />
            <Text label="Notes (optional)" value={e.notes} onChange={(x) => u({ notes: x })} />
          </>
        )} />
      <h2 className="serif sub">Projects</h2>
      <ArrayEditor items={r.projects} noun="project" blank={{
        title: "",
        stack: "",
        bullets: "",
        link: ""
      }} onChange={(projects) => up({ projects })}

        render={(p, u) => (
          <>
            <div className="two">
              <Text label="Title" value={p.title} onChange={(x) => u({ title: x })} />
              <Text label="Link to case study" value={p.link} onChange={(x) => u({ link: x })} />
            </div>
            <Text label="Stack" value={p.stack} onChange={(x) => u({ stack: x })} />
            <Area label="Impact bullets (one per line)" rows={3} value={p.bullets} onChange={(x) => u({ bullets: x })} /></>)} />
      <h2 className="serif sub">Experience</h2>
      <ArrayEditor items={r.experience} noun="role" blank={{ org: "", role: "", period: "", bullets: "" }} onChange={(experience) => up({ experience })}
        render={(e, u) => (
          <>
            <div className="two">
              <Text label="Role" value={e.role} onChange={(x) => u({ role: x })} />
              <Text label="Organisation" value={e.org} onChange={(x) => u({ org: x })} />
            </div>
            <Text label="Period" value={e.period} onChange={(x) => u({ period: x })} />
            <Area label="Bullets (one per line)" rows={3} value={e.bullets} onChange={(x) => u({ bullets: x })} /></>)} />
      <h2 className="serif sub">Skills</h2>
      <ArrayEditor items={r.skills} noun="group" blank={{ label: "", items: "" }} onChange={(skills) => up({ skills })}
        render={(g, u) => (
          <>
            <div className="two">
              <Text label="Group" value={g.label} onChange={(x) => u({ label: x })} />
              <Text label="Items, comma-separated" value={g.items} onChange={(x) => u({ items: x })} />
            </div>
          </>)} />
      <Area label="Achievements and certifications (one per line)" value={r.achievements} onChange={(x) => up({ achievements: x })} />
      {node}
    </div>
  );
}
