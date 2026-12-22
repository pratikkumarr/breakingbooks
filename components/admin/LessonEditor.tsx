"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, FileText, Loader2, Plus, Sparkles, Trash2, Video } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";
import { fetchYoutubeVideoDuration } from "@/app/actions/youtube";
import { FileUpload } from "@/components/ui/file-upload";
import { Notice } from "@/components/ui/Notice";
import { Toast } from "@/components/ui/toast";
import { buttonStyles, fieldStyles, labelStyles } from "@/components/ui/button-styles";
import { NotesEditor } from "./NotesEditor";
import { QuizEditor } from "./QuizEditor";
import type { QuizQuestion } from "@/lib/quiz";

type Lesson = { id: string; title: string; youtube_url: string | null; pdf_url: string | null; duration_min: number | null };
type Resource = { url: string; label: string };

function readResources(raw: string | null): Resource[] {
  const t = raw?.trim();
  if (!t) return [];
  if (t.startsWith("[")) {
    try {
      const parsed = JSON.parse(t);
      if (Array.isArray(parsed)) return parsed.filter((r) => typeof r?.url === "string").map((r) => ({ url: r.url, label: r.label ?? "" }));
    } catch { /* fall through */ }
  }
  return [{ url: t, label: "" }];
}

const TABS = [
  { id: "details", label: "Video & PDFs", Icon: Video },
  { id: "notes", label: "Notes", Icon: FileText },
  { id: "quiz", label: "Quiz", Icon: Sparkles },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function LessonEditor({ lesson, notes, questions, publicHref }: { lesson: Lesson; notes: string; questions: QuizQuestion[]; publicHref: string | null }) {
  const [tab, setTab] = useState<Tab>("details");
  return (
    <div>
      <div role="tablist" aria-label="Unit editor" className="flex gap-1 overflow-x-auto rounded-2xl bg-surface p-1.5 shadow-[var(--shadow-card)]">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 font-semibold ${tab === id ? "bg-brand text-on-brand" : "text-ink hover:bg-sand"}`}>
            <Icon aria-hidden="true" className="h-4 w-4" /> {label}
            {id === "quiz" && <span className="rounded-full bg-black/10 px-2 text-xs">{questions.length}</span>}
          </button>
        ))}
      </div>
      <div className="mt-6">
        <div role="tabpanel" id="panel-details" aria-labelledby="tab-details" hidden={tab !== "details"}><DetailsForm lesson={lesson} publicHref={publicHref} /></div>
        <div role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" hidden={tab !== "notes"}><NotesEditor lessonId={lesson.id} initial={notes} /></div>
        <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz" hidden={tab !== "quiz"}><QuizEditor lessonId={lesson.id} initial={questions} /></div>
      </div>
    </div>
  );
}

function DetailsForm({ lesson, publicHref }: { lesson: Lesson; publicHref: string | null }) {
  const router = useRouter();
  const [title, setTitle] = useState(lesson.title);
  const [youtube, setYoutube] = useState(lesson.youtube_url ?? "");
  const [duration, setDuration] = useState(lesson.duration_min ?? 0);
  const [resources, setResources] = useState<Resource[]>(readResources(lesson.pdf_url));
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState(false);

  async function fetchDuration() {
    setFetching(true);
    setError(null);
    try {
      const res = await fetchYoutubeVideoDuration(youtube);
      if (res.error) setError(res.error);
      else if (res.duration !== undefined) setDuration(res.duration);
    } finally {
      setFetching(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const valid = resources.filter((r) => r.url.trim());
    const { error } = await createClient().from("lessons").update({
      title: title.trim(),
      youtube_url: youtube.trim(),
      duration_min: Number.isFinite(duration) ? Math.max(0, Math.round(duration)) : 0,
      pdf_url: valid.length ? JSON.stringify(valid) : "",
    }).eq("id", lesson.id);
    setSaving(false);
    if (error) return setError(error.message);
    setToast(true);
    setTimeout(() => setToast(false), 5100);
    await refreshPublicContent();
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-6 rounded-2xl bg-surface p-6 shadow-[var(--shadow-card)]">
      {toast && <Toast message="Unit saved." />}
      {error && <Notice tone="error">{error}</Notice>}
      <div>
        <label htmlFor="l-title" className={labelStyles}>Unit title</label>
        <input id="l-title" required value={title} onChange={(e) => setTitle(e.target.value)} className={`${fieldStyles} mt-1.5`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_140px] sm:items-end">
        <div>
          <label htmlFor="l-yt" className={labelStyles}>YouTube link</label>
          <input id="l-yt" type="url" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" aria-describedby="l-yt-hint" className={`${fieldStyles} mt-1.5`} />
        </div>
        <button type="button" onClick={fetchDuration} disabled={!youtube || fetching} className={buttonStyles({ variant: "secondary" })}>
          {fetching ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Clock className="h-4 w-4" aria-hidden="true" />} Get duration
        </button>
        <div>
          <label htmlFor="l-dur" className={labelStyles}>Minutes</label>
          <input id="l-dur" type="number" min={0} value={duration} onChange={(e) => setDuration(parseInt(e.target.value) || 0)} className={`${fieldStyles} mt-1.5`} />
        </div>
      </div>
      <p id="l-yt-hint" className="-mt-3 text-sm text-muted">Leave empty to show &ldquo;Video coming soon&rdquo; to students. Paste the link when the video is live.</p>

      <fieldset className="space-y-3">
        <legend className={labelStyles}>PDF downloads</legend>
        {resources.map((r, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl bg-cream p-3 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor={`r-label-${i}`}>PDF {i + 1} label</label>
            <input id={`r-label-${i}`} value={r.label} onChange={(e) => setResources((rs) => rs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder="Label, e.g. Unit 1 notes" className={`${fieldStyles} sm:w-60`} />
            <label className="sr-only" htmlFor={`r-url-${i}`}>PDF {i + 1} link</label>
            <input id={`r-url-${i}`} type="url" value={r.url} onChange={(e) => setResources((rs) => rs.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} placeholder="https://…" className={`${fieldStyles} min-w-0 flex-1 text-sm`} />
            <button type="button" onClick={() => setResources((rs) => rs.filter((_, j) => j !== i))} aria-label={`Remove PDF ${i + 1}`} className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-coral hover:bg-coral-soft"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        ))}
        <FileUpload bucket="lesson-notes" accept="application/pdf" label="Upload a PDF" onUploadSuccess={(url) => setResources((rs) => [...rs, { url, label: "" }])} />
        <button type="button" onClick={() => setResources((rs) => [...rs, { url: "", label: "" }])} className={buttonStyles({ variant: "ghost", size: "sm" })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a link instead
        </button>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
        {publicHref && <a href={publicHref} target="_blank" rel="noopener" className={buttonStyles({ variant: "ghost" })}>Preview on site<span className="sr-only"> (opens in a new tab)</span></a>}
        <button type="submit" disabled={saving} className={buttonStyles()}>{saving ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...</> : "Save unit"}</button>
      </div>
    </form>
  );
}
