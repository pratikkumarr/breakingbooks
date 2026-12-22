import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { CONTENT_TAG, CONTENT_TTL } from "@/lib/content-tag";
import type { QuizQuestion } from "@/lib/quiz";

/*
 * Published course content, shared between visitors through the Next.js data cache.
 *
 * Reads use the anon key WITHOUT cookies, so RLS returns only what a logged-out visitor
 * may see. Never read user data (progress, scores, orders) here: it would be shared.
 * Query errors are thrown inside the cached functions so a failure is never cached.
 */
function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const options = { revalidate: CONTENT_TTL, tags: [CONTENT_TAG] };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function countByLesson(rows: { lesson_id: string }[]) {
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.lesson_id] = (counts[r.lesson_id] ?? 0) + 1;
  return counts;
}

/** All published courses, by class and then newest first. */
export const getPublishedCourses = unstable_cache(async () => {
  const { data, error } = await publicClient()
    .from("courses")
    .select("id, slug, title, description, thumbnail_url, subject, class_level")
    .eq("published", true)
    .order("class_level")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load courses: ${error.code}`);
  return data;
}, ["published-courses"], options);

const loadCourse = unstable_cache(async (slug: string) => {
  const db = publicClient();
  const { data, error } = await db
    .from("courses")
    .select("id, title, description, thumbnail_url, class_level, subject, lessons(id, title, order_index, duration_min, youtube_url, pdf_url)")
    .eq("slug", slug)
    .eq("published", true)
    .order("order_index", { referencedTable: "lessons", ascending: true })
    .maybeSingle();
  if (error) throw new Error(`Could not load course: ${error.code}`);
  if (!data) return null;
  const { lessons, ...course } = data;
  const ids = lessons.map((l) => l.id as string);
  if (!ids.length) return { course, lessons, noteIds: [] as string[], quizCounts: {} as Record<string, number> };

  // Only ids are needed for the badges: "\S" keeps notes that contain any text.
  const [notes, quiz] = await Promise.all([
    db.from("lesson_notes").select("lesson_id").in("lesson_id", ids).filter("body", "match", "\\S"),
    db.from("quiz_questions").select("lesson_id").in("lesson_id", ids),
  ]);
  if (notes.error || quiz.error) throw new Error(`Could not load study counts: ${(notes.error ?? quiz.error)!.code}`);
  return { course, lessons, noteIds: notes.data.map((n) => n.lesson_id as string), quizCounts: countByLesson(quiz.data) };
}, ["public-course"], options);

/** A published course with its lessons, which lessons have notes, and quiz question counts. */
export const getPublicCourse = cache(async (slug: string) => (slug.length > 150 ? null : loadCourse(slug)));

/** A published lesson with its course, plus the course's lesson list for navigation. */
export const getPublicLesson = cache(async (slug: string, lessonId: string) => {
  if (!UUID.test(lessonId)) return null;
  const data = await getPublicCourse(slug);
  if (!data) return null;
  const { course, lessons } = data;
  const position = lessons.findIndex((l) => l.id === lessonId.toLowerCase());
  if (position < 0) return null;
  return {
    course,
    lesson: lessons[position],
    siblings: lessons,
    position,
    previous: lessons[position - 1] ?? null,
    next: lessons[position + 1] ?? null,
  };
});

const loadNotes = unstable_cache(async (lessonId: string) => {
  const { data, error } = await publicClient().from("lesson_notes").select("body").eq("lesson_id", lessonId).maybeSingle();
  if (error) throw new Error(`Could not load notes: ${error.code}`);
  return data?.body?.trim() ? (data.body as string) : null;
}, ["public-notes"], options);

/** Notes for a lesson already checked with getPublicLesson. A failed read shows the page without notes. */
export const getPublicNotes = cache((lessonId: string) =>
  loadNotes(lessonId).catch((err) => { console.error(err); return null; }));

const loadQuestions = unstable_cache(async (lessonId: string) => {
  const { data, error } = await publicClient()
    .from("quiz_questions")
    .select("id, position, kind, topic, question, options, correct_index, explanation")
    .eq("lesson_id", lessonId)
    .order("position", { ascending: true });
  if (error) throw new Error(`Could not load quiz: ${error.code}`);
  return data as QuizQuestion[];
}, ["public-questions"], options);

export const getPublicQuestions = cache((lessonId: string) =>
  loadQuestions(lessonId).catch((err): QuizQuestion[] => { console.error(err); return []; }));

export type PracticeGroup = {
  course: { id: string; slug: string; title: string; class_level: string | null; subject: string | null };
  lessons: { id: string; title: string; order_index: number; count: number }[];
};

/** Every published lesson that has a quiz, grouped by course. */
export const getPracticeGroups = unstable_cache(async (): Promise<PracticeGroup[]> => {
  const db = publicClient();
  const { data: rows, error } = await db.from("quiz_questions").select("lesson_id");
  if (error) throw new Error(`Could not load quizzes: ${error.code}`);
  const counts = countByLesson(rows);
  if (!rows.length) return [];
  const { data: lessons, error: lessonError } = await db
    .from("lessons")
    .select("id, title, order_index, courses!inner(id, slug, title, class_level, subject, published)")
    .in("id", Object.keys(counts))
    .eq("courses.published", true);
  if (lessonError) throw new Error(`Could not load quiz lessons: ${lessonError.code}`);
  const byCourse = new Map<string, PracticeGroup>();
  for (const l of lessons) {
    const c = (Array.isArray(l.courses) ? l.courses[0] : l.courses) as PracticeGroup["course"] | null;
    if (!c) continue;
    if (!byCourse.has(c.id)) byCourse.set(c.id, { course: c, lessons: [] });
    byCourse.get(c.id)!.lessons.push({ id: l.id, title: l.title, order_index: l.order_index, count: counts[l.id] ?? 0 });
  }
  const groups = [...byCourse.values()];
  groups.forEach((g) => g.lessons.sort((a, b) => a.order_index - b.order_index));
  return groups;
}, ["practice-groups"], options);
