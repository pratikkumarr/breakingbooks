import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { books } from "@/lib/books";
import { siteUrl } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const pages = ["", "/courses", "/practice", "/books", ...books.map((b) => `/books/${b.slug}`), "/about", "/contact", "/privacy", "/terms", "/refunds", "/disclaimer", "/privacy-settings"];
  const { data: courses, error } = await supabase.from("courses").select("id, slug, lessons!inner(id)").eq("published", true);
  if (error) console.error("Sitemap: could not load courses:", error.code);

  // Lessons with notes are indexable study pages; their quizzes too.
  const { data: notes } = await supabase.from("lesson_notes").select("lesson_id");
  const { data: quiz } = await supabase.from("quiz_questions").select("lesson_id");
  const withNotes = new Set(notes?.map((n) => n.lesson_id));
  const withQuiz = new Set(quiz?.map((q) => q.lesson_id));

  const entries: MetadataRoute.Sitemap = pages.map((p) => ({ url: siteUrl + (p || "/") }));
  for (const c of courses ?? []) {
    const slug = encodeURIComponent(c.slug);
    entries.push({ url: `${siteUrl}/courses/${slug}` });
    for (const l of (c.lessons as { id: string }[]) ?? []) {
      if (withNotes.has(l.id)) entries.push({ url: `${siteUrl}/courses/${slug}/lessons/${l.id}` });
      if (withQuiz.has(l.id)) entries.push({ url: `${siteUrl}/courses/${slug}/lessons/${l.id}/quiz` });
    }
  }
  return entries;
}
