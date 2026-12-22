"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Loader2, PencilLine } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";
import { keyTerms, notesToc, parseNotes, readingMinutes } from "@/lib/notes";
import { plural } from "@/lib/format";
import { NotesRenderer } from "@/components/notes/NotesRenderer";
import { FileUpload } from "@/components/ui/file-upload";
import { Notice } from "@/components/ui/Notice";
import { Toast } from "@/components/ui/toast";
import { buttonStyles } from "@/components/ui/button-styles";

const SNIPPETS: { label: string; text: string; hint: string }[] = [
  { label: "Chapter", text: "\n# Chapter 1: Chapter name\n", hint: "Big chapter heading (shown in contents)" },
  { label: "Section", text: "\n## Section heading\n", hint: "Section heading (shown in contents)" },
  { label: "Point", text: "\n- A short point\n", hint: "Bullet point" },
  { label: "Key term", text: "\n- **Term**: Its meaning in one line.\n", hint: "Also becomes a flashcard" },
  { label: "Steps", text: "\n1. First step\n2. Second step\n", hint: "Numbered list" },
  { label: "Table", text: "\n| Heading 1 | Heading 2 |\n| Cell | Cell |\n| Cell | Cell |\n", hint: "First row is the header" },
  { label: "Exam tip", text: "\n> **Exam tip**: Write the tip here.\n", hint: "Highlighted tip box" },
  { label: "Code", text: "\n~Sub Main\n~    Print \"Hello\"\n~End Sub\n", hint: "Each code line starts with ~" },
];

export function NotesEditor({ lessonId, initial }: { lessonId: string; initial: string }) {
  const router = useRouter();
  const [body, setBody] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [view, setView] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const dirty = body !== saved;

  const blocks = useMemo(() => parseNotes(body), [body]);
  const stats = useMemo(() => ({ sections: notesToc(blocks).length, terms: keyTerms(blocks).length, minutes: body.trim() ? readingMinutes(body) : 0 }), [blocks, body]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function insert(text: string) {
    const el = ref.current;
    if (!el) return setBody((b) => b + text);
    const start = el.selectionStart, end = el.selectionEnd;
    const next = body.slice(0, start) + text + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + text.length, start + text.length); });
  }

  async function save() {
    setSaving(true);
    setError(null);
    const { error } = await createClient().from("lesson_notes").upsert({ lesson_id: lessonId, body, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) return setError(error.message.includes("lesson_notes") ? "The notes table doesn't exist yet. Run the study-content migration first (see PROJECT.md)." : error.message);
    setSaved(body);
    setToast(true);
    setTimeout(() => setToast(false), 5100);
    await refreshPublicContent();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {toast && <Toast message="Notes saved." />}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-3 shadow-[var(--shadow-card)]">
        <div role="group" aria-label="View" className="flex rounded-full bg-sand p-1 lg:hidden">
          {(["write", "preview"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${view === v ? "bg-surface shadow" : "text-muted"}`}>
              {v === "write" ? <PencilLine className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}{v === "write" ? "Write" : "Preview"}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">{plural(stats.sections, "section")} · {plural(stats.terms, "flashcard")} · {stats.minutes} min read {dirty && <span className="ml-2 font-semibold text-marigold-ink">· Unsaved changes</span>}</p>
        <button type="button" onClick={save} disabled={saving || !dirty} className={buttonStyles({ size: "sm" })}>
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...</> : "Save notes"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${view === "preview" ? "hidden" : ""} space-y-3 lg:block`}>
          <div className="flex flex-wrap gap-1.5" role="toolbar" aria-label="Insert">
            {SNIPPETS.map((s) => (
              <button key={s.label} type="button" title={s.hint} onClick={() => insert(s.text)} className="min-h-10 rounded-full bg-surface px-3 text-sm font-semibold ring-1 ring-inset ring-line-strong hover:ring-brand">
                + {s.label}
              </button>
            ))}
          </div>
          <label htmlFor="notes-body" className="sr-only">Notes text</label>
          <textarea
            id="notes-body"
            ref={ref}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            spellCheck
            className="h-[70vh] w-full resize-y rounded-2xl border border-line-strong bg-surface p-4 font-mono text-[0.9rem] leading-relaxed focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
            placeholder={"# Chapter 1: Introduction to Styles\n\n## What is a Style?\n- **Style**: A set of formatting saved under one name.\n- Editing one style changes every place it is used."}
          />
          <details className="rounded-2xl bg-surface p-4 text-sm shadow-[var(--shadow-card)]">
            <summary className="font-semibold">Add an image</summary>
            <p className="mt-2 text-muted">Upload any image (PNG, JPG or WebP). It is converted to WebP and inserted where your cursor is.</p>
            <FileUpload bucket="course-thumbnails" accept="image/*" label="Upload image" className="mt-3" onUploadSuccess={(url) => insert(`\n![Caption for the image](${url})\n`)} />
          </details>
          <details className="rounded-2xl bg-surface p-4 text-sm shadow-[var(--shadow-card)]">
            <summary className="font-semibold">Notes format guide</summary>
            <ul className="mt-3 space-y-1.5 font-mono text-[0.8125rem]">
              <li># Chapter title</li><li>## Section heading</li><li>### Small heading</li>
              <li>- point &nbsp;&nbsp;·&nbsp;&nbsp; - **Term**: meaning (flashcard)</li>
              <li>1. numbered step</li><li>| A | B | (first row = header)</li>
              <li>![Caption](https://image-url)</li><li>~code line</li><li>&gt; **Exam tip**: text</li>
              <li>**bold** · *italic* · `code`</li>
            </ul>
          </details>
        </div>
        <div className={`${view === "write" ? "hidden" : ""} lg:block`}>
          <div className="h-[70vh] overflow-y-auto rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)] lg:mt-[3.25rem]">
            {body.trim() ? <NotesRenderer blocks={blocks} /> : <p className="text-muted">The preview appears here as you type.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
