import { cache } from "react";
import { createClient } from "@/utils/supabase/server";

/** A published lesson with its course, plus the course's lesson list for navigation. */
export const getPublicLesson = cache(async (slug: string, lessonId: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) return null;
  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id, title, class_level, subject")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!course) return null;
  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, title, youtube_url, pdf_url, duration_min")
    .eq("id", lessonId)
    .eq("course_id", course.id)
    .maybeSingle();
  if (!lesson) return null;
  const { data: siblings } = await supabase
    .from("lessons")
    .select("id, title")
    .eq("course_id", course.id)
    .order("order_index", { ascending: true });
  const list = siblings ?? [];
  const position = list.findIndex((l) => l.id === lesson.id);
  return {
    course,
    lesson,
    siblings: list,
    position,
    previous: position > 0 ? list[position - 1] : null,
    next: position >= 0 && position < list.length - 1 ? list[position + 1] : null,
  };
});
