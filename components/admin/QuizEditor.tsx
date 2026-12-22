"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Edit, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";
import { AR_OPTIONS, parseBulkQuestions, type DraftQuestion, type QuizQuestion } from "@/lib/quiz";
import { Badge } from "@/components/ui/Badge";
import { Notice } from "@/components/ui/Notice";
import { buttonStyles, fieldStyles, labelStyles } from "@/components/ui/button-styles";

const LETTERS = "ABCDEF";
const blank = (): DraftQuestion => ({ kind: "mcq", topic: null, question: "", options: ["", "", "", ""], correct_index: 0, explanation: null });

function tableMissing(msg: string) {
  return msg.includes("quiz_questions") ? "The quiz table doesn't exist yet. Run the study-content migration first (see PROJECT.md)." : msg;
}

export function QuizEditor({ lessonId, initial }: { lessonId: string; initial: QuizQuestion[] }) {
  const router = useRouter();
  const [questions, setQuestions] = useState(initial);
  const [editing, setEditing] = useState<{ id: string | null; draft: DraftQuestion } | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const topics = useMemo(() => Array.from(new Set(questions.map((q) => q.topic).filter(Boolean))) as string[], [questions]);
  const shown = filter === "all" ? questions : questions.filter((q) => q.topic === filter);

  async function saveDraft(draft: DraftQuestion, id: string | null) {
    setError(null);
    const supabase = createClient();
    const payload = {
      kind: draft.kind,
      topic: draft.topic?.trim() || null,
      question: draft.question.trim(),
      options: draft.kind === "ar" ? AR_OPTIONS : draft.options.map((o) => o.trim()),
      correct_index: draft.correct_index,
      explanation: draft.explanation?.trim() || null,
    };
    if (id) {
      const { data, error } = await supabase.from("quiz_questions").update(payload).eq("id", id).select().single();
      if (error) { setError(tableMissing(error.message)); return false; }
      setQuestions((qs) => qs.map((q) => (q.id === id ? (data as QuizQuestion) : q)));
    } else {
      const position = (questions.at(-1)?.position ?? -1) + 1;
      const { data, error } = await supabase.from("quiz_questions").insert({ ...payload, lesson_id: lessonId, position }).select().single();
      if (error) { setError(tableMissing(error.message)); return false; }
      setQuestions((qs) => [...qs, data as QuizQuestion]);
    }
    setEditing(null);
    await refreshPublicContent();
    router.refresh();
    return true;
  }

  async function remove(q: QuizQuestion) {
    if (!window.confirm("Delete this question?")) return;
    const { error } = await createClient().from("quiz_questions").delete().eq("id", q.id);
    if (error) return setError(error.message);
    setQuestions((qs) => qs.filter((x) => x.id !== q.id));
    await refreshPublicContent();
    router.refresh();
  }

  async function move(q: QuizQuestion, dir: -1 | 1) {
    const i = questions.findIndex((x) => x.id === q.id);
    const j = i + dir;
    if (j < 0 || j >= questions.length) return;
    const next = [...questions];
    [next[i], next[j]] = [next[j], next[i]];
    const renumbered = next.map((x, k) => ({ ...x, position: k }));
    setQuestions(renumbered);
    const supabase = createClient();
    await Promise.all([renumbered[i], renumbered[j]].map((x) => supabase.from("quiz_questions").update({ position: x.position }).eq("id", x.id)));
    await refreshPublicContent();
  }

  async function importMany(drafts: DraftQuestion[]) {
    setError(null);
    const start = (questions.at(-1)?.position ?? -1) + 1;
    const rows = drafts.map((d, i) => ({ ...d, lesson_id: lessonId, position: start + i }));
    const { data, error } = await createClient().from("quiz_questions").insert(rows).select();
    if (error) { setError(tableMissing(error.message)); return false; }
    setQuestions((qs) => [...qs, ...((data ?? []) as QuizQuestion[])]);
    setBulkOpen(false);
    await refreshPublicContent();
    router.refresh();
    return true;
  }

  return (
    <div className="space-y-4">
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface p-3 shadow-[var(--shadow-card)]">
        <button type="button" onClick={() => { setBulkOpen(false); setEditing({ id: null, draft: blank() }); }} className={buttonStyles({ size: "sm" })}><Plus className="h-4 w-4" aria-hidden="true" /> Add question</button>
        <button type="button" onClick={() => { setEditing(null); setBulkOpen((v) => !v); }} aria-expanded={bulkOpen} className={buttonStyles({ variant: "secondary", size: "sm" })}><Upload className="h-4 w-4" aria-hidden="true" /> Paste many</button>
        {topics.length > 1 && (
          <>
            <label htmlFor="q-filter" className="ml-auto text-sm font-semibold">Show</label>
            <select id="q-filter" value={filter} onChange={(e) => setFilter(e.target.value)} className={`${fieldStyles} w-auto min-h-11 py-1 text-sm`}>
              <option value="all">All topics ({questions.length})</option>
              {topics.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </>
        )}
      </div>

      {bulkOpen && <BulkImport onImport={importMany} onCancel={() => setBulkOpen(false)} />}
      {editing && !editing.id && <QuestionForm initial={editing.draft} topics={topics} onSave={(d) => saveDraft(d, null)} onCancel={() => setEditing(null)} />}

      {shown.length ? (
        <ol className="space-y-2">
          {shown.map((q) => {
            const n = questions.findIndex((x) => x.id === q.id) + 1;
            return editing?.id === q.id ? (
              <li key={q.id}><QuestionForm initial={editing.draft} topics={topics} onSave={(d) => saveDraft(d, q.id)} onCancel={() => setEditing(null)} /></li>
            ) : (
              <li key={q.id} className="flex gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
                <span className="font-display text-lg font-semibold text-muted">{n}.</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={q.kind === "ar" ? "warm" : "brand"}>{q.kind === "ar" ? "Assertion-Reason" : "MCQ"}</Badge>
                    {q.topic && <Badge tone="outline">{q.topic}</Badge>}
                  </div>
                  <p className="mt-2 whitespace-pre-line font-semibold">{q.question}</p>
                  <p className="mt-1 text-sm text-success">✓ {LETTERS[q.correct_index]}) {q.options[q.correct_index]}</p>
                </div>
                <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row">
                  <button type="button" onClick={() => move(q, -1)} aria-label={`Move question ${n} up`} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-sand"><ChevronUp className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => move(q, 1)} aria-label={`Move question ${n} down`} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-sand"><ChevronDown className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => setEditing({ id: q.id, draft: { kind: q.kind, topic: q.topic, question: q.question, options: [...q.options], correct_index: q.correct_index, explanation: q.explanation } })} aria-label={`Edit question ${n}`} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-sand hover:text-brand"><Edit className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => remove(q)} aria-label={`Delete question ${n}`} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-coral-soft hover:text-coral"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rounded-2xl bg-surface p-8 text-center text-muted shadow-[var(--shadow-card)]">No questions yet. Add one, or paste many at once.</p>
      )}
    </div>
  );
}

function QuestionForm({ initial, topics, onSave, onCancel }: { initial: DraftQuestion; topics: string[]; onSave: (d: DraftQuestion) => Promise<boolean | void>; onCancel: () => void }) {
  const [d, setD] = useState<DraftQuestion>(initial);
  const [busy, setBusy] = useState(false);
  const ar = d.kind === "ar";
  const arParts = useMemo(() => {
    const m = d.question.match(/^Assertion \(A\):\s*([\s\S]*?)\nReason \(R\):\s*([\s\S]*)$/);
    return m ? { a: m[1], r: m[2] } : { a: d.question, r: "" };
  }, [d.question]);
  const setAr = (a: string, r: string) => setD({ ...d, question: `Assertion (A): ${a}\nReason (R): ${r}` });
  const options = ar ? AR_OPTIONS : d.options;
  const valid = ar ? Boolean(arParts.a.trim() && arParts.r.trim()) : Boolean(d.question.trim()) && d.options.filter((o) => o.trim()).length >= 2 && Boolean(d.options[d.correct_index]?.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    const clean = ar ? d : { ...d, options: d.options.filter((o, i) => o.trim() || i === d.correct_index) };
    await onSave(clean);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-surface p-5 shadow-[var(--shadow-lift)] ring-2 ring-brand/30">
      <div className="flex flex-wrap gap-4">
        <fieldset>
          <legend className={labelStyles}>Type</legend>
          <div className="mt-1.5 flex rounded-full bg-sand p-1">
            {(["mcq", "ar"] as const).map((k) => (
              <label key={k} className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 text-sm font-semibold ${d.kind === k ? "bg-surface shadow" : "text-muted"}`}>
                <input type="radio" name="kind" className="sr-only" checked={d.kind === k} onChange={() => setD(k === "ar" ? { ...d, kind: "ar", question: `Assertion (A): ${d.question}\nReason (R): `, correct_index: 0 } : { ...d, kind: "mcq", options: d.options.length >= 2 ? d.options : ["", "", "", ""], correct_index: 0 })} />
                {k === "mcq" ? "Multiple choice" : "Assertion-Reason"}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="min-w-48 flex-1">
          <label htmlFor="q-topic" className={labelStyles}>Topic / chapter (optional)</label>
          <input id="q-topic" list="q-topics" value={d.topic ?? ""} onChange={(e) => setD({ ...d, topic: e.target.value })} className={`${fieldStyles} mt-1.5`} />
          <datalist id="q-topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
        </div>
      </div>

      {ar ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="q-a" className={labelStyles}>Assertion (A)</label><textarea id="q-a" rows={3} value={arParts.a} onChange={(e) => setAr(e.target.value, arParts.r)} className={`${fieldStyles} mt-1.5`} /></div>
          <div><label htmlFor="q-r" className={labelStyles}>Reason (R)</label><textarea id="q-r" rows={3} value={arParts.r} onChange={(e) => setAr(arParts.a, e.target.value)} className={`${fieldStyles} mt-1.5`} /></div>
        </div>
      ) : (
        <div><label htmlFor="q-text" className={labelStyles}>Question</label><textarea id="q-text" rows={2} value={d.question} onChange={(e) => setD({ ...d, question: e.target.value })} className={`${fieldStyles} mt-1.5`} /></div>
      )}

      <fieldset>
        <legend className={labelStyles}>Options: choose the correct one</legend>
        <div className="mt-2 space-y-2">
          {options.map((o, i) => (
            <div key={i} className={`flex items-center gap-2 rounded-xl p-1.5 ${d.correct_index === i ? "bg-success-soft" : ""}`}>
              <input type="radio" name="correct" aria-label={`Option ${LETTERS[i]} is correct`} checked={d.correct_index === i} onChange={() => setD({ ...d, correct_index: i })} className="h-5 w-5 shrink-0 accent-[var(--brand)]" />
              <span className="w-5 font-bold">{LETTERS[i]}</span>
              {ar ? <span className="text-sm">{o}</span> : (
                <>
                  <label htmlFor={`opt-${i}`} className="sr-only">Option {LETTERS[i]}</label>
                  <input id={`opt-${i}`} value={o} onChange={(e) => setD({ ...d, options: d.options.map((x, j) => (j === i ? e.target.value : x)) })} className={`${fieldStyles} min-h-11 py-1.5`} />
                  {d.options.length > 2 && (
                    <button type="button" aria-label={`Remove option ${LETTERS[i]}`} onClick={() => setD({ ...d, options: d.options.filter((_, j) => j !== i), correct_index: d.correct_index === i ? 0 : d.correct_index > i ? d.correct_index - 1 : d.correct_index })} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:text-coral"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
        {!ar && d.options.length < 6 && <button type="button" onClick={() => setD({ ...d, options: [...d.options, ""] })} className={buttonStyles({ variant: "ghost", size: "sm", className: "mt-2" })}><Plus className="h-4 w-4" aria-hidden="true" /> Add option</button>}
      </fieldset>

      <div><label htmlFor="q-exp" className={labelStyles}>Explanation (optional, shown after answering)</label><textarea id="q-exp" rows={2} value={d.explanation ?? ""} onChange={(e) => setD({ ...d, explanation: e.target.value })} className={`${fieldStyles} mt-1.5`} /></div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={buttonStyles({ variant: "ghost" })}>Cancel</button>
        <button type="submit" disabled={!valid || busy} className={buttonStyles()}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...</> : "Save question"}</button>
      </div>
    </form>
  );
}

function BulkImport({ onImport, onCancel }: { onImport: (d: DraftQuestion[]) => Promise<boolean | void>; onCancel: () => void }) {
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const parsed = useMemo(() => parseBulkQuestions(text), [text]);
  async function go() {
    setBusy(true);
    await onImport(parsed.questions.map((q) => ({ ...q, topic: q.topic ?? (topic.trim() || null) })));
    setBusy(false);
  }
  return (
    <div className="space-y-4 rounded-2xl bg-surface p-5 shadow-[var(--shadow-lift)] ring-2 ring-marigold/50">
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div>
          <label htmlFor="bulk" className={labelStyles}>Paste questions</label>
          <textarea id="bulk" rows={14} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldStyles} mt-1.5 font-mono text-sm`}
            placeholder={"Q: Which key opens the Styles panel?\na) F5\nb) F11 *\nc) F7\nd) F9\nExplanation: F11 opens the Styles deck.\n\nQ: Next question…"} />
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-semibold">Format</p>
          <p className="text-muted">Start each question with <code>Q:</code>, list options as <code>a)</code> <code>b)</code>…, and put <code>*</code> after the correct one. Leave a blank line between questions.</p>
          <p className="text-muted">Book format also works: <code>Q: question ;; correct ;; wrong ;; wrong ;; wrong</code> and <code>AR: assertion ;; reason ;; a</code>.</p>
          <div><label htmlFor="bulk-topic" className="font-semibold">Topic for these (optional)</label><input id="bulk-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={`${fieldStyles} mt-1`} /></div>
        </div>
      </div>
      {parsed.errors.length > 0 && <Notice tone="error"><ul className="list-disc pl-4">{parsed.errors.slice(0, 5).map((e, i) => <li key={i}>{e}</li>)}</ul></Notice>}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <p className="mr-auto text-sm font-semibold">{parsed.questions.length} question{parsed.questions.length === 1 ? "" : "s"} ready</p>
        <button type="button" onClick={onCancel} className={buttonStyles({ variant: "ghost" })}>Cancel</button>
        <button type="button" onClick={go} disabled={!parsed.questions.length || busy} className={buttonStyles()}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Adding...</> : `Add ${parsed.questions.length} questions`}</button>
      </div>
    </div>
  );
}
