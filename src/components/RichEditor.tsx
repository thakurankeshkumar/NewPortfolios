"use client";
import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import MediaLibrary from "./MediaLibrary";
import { optimize } from "@/lib/img";

export default function RichEditor({ value, onChange }: { value: string; onChange: (h: string) => void }) {
  const [pick, setPick] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit, LinkExt.configure({ openOnClick: false }), ImageExt],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    editorProps: { 
      attributes: { 
        class: "prose rte", "aria-label": "Post body" 
      } 
    },
  });
  if (!editor) return <div className="rte muted">Loading editor…</div>;
  const c = () => editor.chain().focus();
  const B = (label: string, on: boolean, run: () => void) => <button type="button" className={`tb ${on ? "on" : ""}`} aria-pressed={on} onClick={run}>{label}</button>;
  function link() {
    const url = window.prompt("Link address (https://…). Leave empty to remove the link.", editor!.getAttributes("link").href ?? "https://");
    if (url === null) return;
    if (url.trim() === "") c().unsetLink().run(); else c().setLink({ href: url.trim() }).run();
  }
  return (
    <div className="rtew">
      <div className="toolbar" role="toolbar" aria-label="Formatting">
        {B("H2", editor.isActive("heading", { level: 2 }), () => c().toggleHeading({ level: 2 }).run())}
        {B("H3", editor.isActive("heading", { level: 3 }), () => c().toggleHeading({ level: 3 }).run())}
        {B("Bold", editor.isActive("bold"), () => c().toggleBold().run())}
        {B("Italic", editor.isActive("italic"), () => c().toggleItalic().run())}
        {B("Link", editor.isActive("link"), link)}
        {B("Bullets", editor.isActive("bulletList"), () => c().toggleBulletList().run())}
        {B("Numbers", editor.isActive("orderedList"), () => c().toggleOrderedList().run())}
        {B("Quote", editor.isActive("blockquote"), () => c().toggleBlockquote().run())}
        {B("Code", editor.isActive("codeBlock"), () => c().toggleCodeBlock().run())}
        {B("Image", false, () => setPick(true))}
      </div>
      <EditorContent editor={editor} />
      {pick && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose an image">
          <div className="modalin">
            <MediaLibrary mode="pick" onClose={() => setPick(false)} onPick={(it) => { c().setImage({ src: optimize(it[0].url, 1200), alt: it[0].alt }).run(); setPick(false); }} />
          </div>
        </div>
      )}
    </div>
  );
}
