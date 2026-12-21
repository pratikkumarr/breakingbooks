import { cache } from "react";
import { createClient } from "@/utils/supabase/server";
import type { QuizQuestion } from "@/lib/quiz";

/*
 * Reads for notes and quizzes. Every helper degrades to "no content" if the
 * study-content migration has not been run yet, so pages never crash.
 */

export const getLessonNotes = cache(async (lessonId: string): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("lesson_notes").select("body").eq("lesson_id", lessonId).maybeSingle();
  if (error) return null;
  return data?.body?.trim() ? data.body : null;
});

export const getLessonQuestions = cache(async (lessonId: string): Promise<QuizQuestion[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quiz_questions")
    .select("id, position, kind, topic, question, options, correct_index, explanation")
    .eq("lesson_id", lessonId)
    .order("position", { ascending: true });
  if (error || !data) return [];
  return data as QuizQuestion[];
});

/** Which lessons have notes, and how many quiz questions each has. */
export const getStudyCounts = cache(async (lessonIdsKey: string) => {
  const lessonIds = lessonIdsKey ? lessonIdsKey.split(",") : [];
  const notes = new Set<string>();
  const quizCounts = new Map<string, number>();
  if (!lessonIds.length) return { notes, quizCounts };
  const supabase = await createClient();
  const [notesRes, quizRes] = await Promise.all([
    supabase.from("lesson_notes").select("lesson_id, body").in("lesson_id", lessonIds),
    supabase.from("quiz_questions").select("lesson_id").in("lesson_id", lessonIds),
  ]);
  notesRes.data?.forEach((n) => { if (n.body?.trim()) notes.add(n.lesson_id); });
  quizRes.data?.forEach((q) => quizCounts.set(q.lesson_id, (quizCounts.get(q.lesson_id) ?? 0) + 1));
  return { notes, quizCounts };
});

/** A logged-in student's best score per lesson. */
export async function getBestScores(userId: string, lessonIds?: string[]) {
  const supabase = await createClient();
  let query = supabase.from("quiz_attempts").select("lesson_id, score, total, created_at").eq("user_id", userId);
  if (lessonIds?.length) query = query.in("lesson_id", lessonIds);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(500);
  const best = new Map<string, { score: number; total: number; percent: number }>();
  if (error || !data) return { best, recent: [] as NonNullable<typeof data> };
  for (const a of data) {
    const percent = Math.round((a.score / a.total) * 100);
    const cur = best.get(a.lesson_id);
    if (!cur || percent > cur.percent) best.set(a.lesson_id, { score: a.score, total: a.total, percent });
  }
  return { best, recent: data };
}
