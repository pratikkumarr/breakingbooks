"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Edit, Loader2, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";
import { Badge } from "@/components/ui/Badge";
import { Notice } from "@/components/ui/Notice";
import { buttonStyles, fieldStyles } from "@/components/ui/button-styles";

export type AdminUnit = { id: string; title: string; order_index: number; hasVideo: boolean; hasNotes: boolean; quizCount: number; pdfCount: number };

export function UnitList({ courseId, units: initial }: { courseId: string; units: AdminUnit[] }) {
  const router = useRouter();
  const [units, setUnits] = useState(initial);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    const { data, error } = await createClient()
      .from("lessons")
      .insert({ course_id: courseId, title: title.trim(), youtube_url: "", pdf_url: "", duration_min: 0, order_index: units.length })
      .select("id")
      .single();
    setBusy(false);
    if (error) return setError(error.message);
    await refreshPublicContent();
    router.push(`/admin/courses/${courseId}/lessons/${data.id}`);
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= units.length) return;
    const next = [...units];
    [next[i], next[j]] = [next[j], next[i]];
    const ordered = next.map((u, k) => ({ ...u, order_index: k }));
    setUnits(ordered);
    const supabase = createClient();
    await Promise.all([ordered[i], ordered[j]].map((u) => supabase.from("lessons").update({ order_index: u.order_index }).eq("id", u.id)));
    await refreshPublicContent();
    router.refresh();
  }

  async function remove(u: AdminUnit) {
    if (!window.confirm(`Delete "${u.title}"? Its notes, quiz questions and students' progress for it will be deleted too. This cannot be undone.`)) return;
    const { error } = await createClient().from("lessons").delete().eq("id", u.id);
    if (error) return setError(error.message);
    setUnits((list) => list.filter((x) => x.id !== u.id));
    await refreshPublicContent();
    router.refresh();
  }

  return (
    <section aria-labelledby="units-title" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 id="units-title" className="text-2xl font-semibold">Units ({units.length})</h2>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <ol className="space-y-2">
        {units.map((u, i) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-3 shadow-[var(--shadow-card)] sm:p-4">
            <div className="flex flex-col">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${u.title} up`} className="flex h-8 w-9 items-center justify-center rounded-lg text-muted hover:bg-sand disabled:opacity-30"><ChevronUp size={18} aria-hidden="true" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === units.length - 1} aria-label={`Move ${u.title} down`} className="flex h-8 w-9 items-center justify-center rounded-lg text-muted hover:bg-sand disabled:opacity-30"><ChevronDown size={18} aria-hidden="true" /></button>
            </div>
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-marigold-soft font-bold text-marigold-ink">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/courses/${courseId}/lessons/${u.id}`} className="font-semibold text-ink hover:text-brand">{u.title}</Link>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Badge tone={u.hasVideo ? "brand" : "warm"}>{u.hasVideo ? "Video" : "Video coming soon"}</Badge>
                <Badge tone={u.hasNotes ? "brand" : "outline"}>{u.hasNotes ? "Notes" : "No notes"}</Badge>
                <Badge tone={u.quizCount ? "brand" : "outline"}>{u.quizCount} quiz Qs</Badge>
                {u.pdfCount > 0 && <Badge tone="outline">{u.pdfCount} PDF</Badge>}
              </div>
            </div>
            <Link href={`/admin/courses/${courseId}/lessons/${u.id}`} className={buttonStyles({ variant: "secondary", size: "sm" })}><Edit size={16} aria-hidden="true" /> Edit<span className="sr-only"> {u.title}</span></Link>
            <button type="button" onClick={() => remove(u)} aria-label={`Delete ${u.title}`} title="Delete unit" className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-coral-soft hover:text-coral"><Trash2 size={18} aria-hidden="true" /></button>
          </li>
        ))}
      </ol>
      <form onSubmit={add} className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-line-strong p-4 sm:flex-row">
        <label htmlFor="new-unit" className="sr-only">New unit title</label>
        <input id="new-unit" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New unit title, e.g. Unit 2: Electronic Spreadsheet" className={fieldStyles} />
        <button type="submit" disabled={busy || !title.trim()} className={buttonStyles({ className: "shrink-0" })}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />} Add unit
        </button>
      </form>
    </section>
  );
}
