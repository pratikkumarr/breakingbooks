"use server";

import { createClient } from "@/utils/supabase/server";

/** Saves a finished quiz for the logged-in student. Returns false (not an error) if not saved. */
export async function saveQuizAttempt(lessonId: string, score: number, total: number) {
  if (!Number.isInteger(score) || !Number.isInteger(total) || total <= 0 || score < 0 || score > total) return { saved: false };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { saved: false, reason: "login" as const };
  const { error } = await supabase.from("quiz_attempts").insert({ user_id: user.id, lesson_id: lessonId, score, total });
  if (error) {
    console.error("Could not save quiz attempt:", error.code);
    return { saved: false };
  }
  return { saved: true };
}
