import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { LessonEditor } from "@/components/admin/LessonEditor";
import { Notice } from "@/components/ui/Notice";
import type { QuizQuestion } from "@/lib/quiz";

export default async function EditUnitPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
  const { id, lessonId } = await params;
  const supabase = await createClient();
  const [{ data: course }, { data: lesson }] = await Promise.all([
    supabase.from("courses").select("id, title, slug, published").eq("id", id).maybeSingle(),
    supabase.from("lessons").select("id, title, youtube_url, pdf_url, duration_min, course_id").eq("id", lessonId).maybeSingle(),
  ]);
  if (!course || !lesson || lesson.course_id !== course.id) notFound();
  const [notesRes, quizRes] = await Promise.all([
    supabase.from("lesson_notes").select("body").eq("lesson_id", lessonId).maybeSingle(),
    supabase.from("quiz_questions").select("id, position, kind, topic, question, options, correct_index, explanation").eq("lesson_id", lessonId).order("position"),
  ]);
  const migrationMissing = Boolean(notesRes.error || quizRes.error);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12">
      <Breadcrumb items={[{ label: "Courses", href: "/admin/courses" }, { label: course.title, href: `/admin/courses/${course.id}` }, { label: lesson.title }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">{lesson.title}</h1>
      {migrationMissing && (
        <Notice tone="warm">Notes and quizzes need the study-content migration. Run <code>supabase/migrations/20261221_study_content.sql</code> in Supabase first.</Notice>
      )}
      <LessonEditor
        lesson={lesson}
        notes={notesRes.data?.body ?? ""}
        questions={(quizRes.data ?? []) as QuizQuestion[]}
        publicHref={course.published ? `/courses/${course.slug}/lessons/${lesson.id}` : null}
      />
    </div>
  );
}
