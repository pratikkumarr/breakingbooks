import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Sparkles } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { QuizIllustration } from "@/components/Illustrations";
import { buttonStyles } from "@/components/ui/button-styles";
import { subjectName } from "@/lib/subjects";
import { books } from "@/lib/books";
import { BookSpotlight } from "@/components/BookSpotlight";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Practice quizzes",
  description: "Free CBSE MCQ and assertion-reason practice quizzes for IT and AI, unit by unit, with instant answers.",
  alternates: { canonical: "/practice" },
};

export default async function PracticePage() {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("quiz_questions").select("lesson_id");
  const counts = new Map<string, number>();
  rows?.forEach((r) => counts.set(r.lesson_id, (counts.get(r.lesson_id) ?? 0) + 1));

  type Group = { course: { id: string; slug: string; title: string; class_level: string | null; subject: string | null }; lessons: { id: string; title: string; order_index: number; count: number }[] };
  const groups: Group[] = [];
  if (counts.size) {
    const { data: lessons } = await supabase
      .from("lessons")
      .select("id, title, order_index, course_id, courses!inner(id, slug, title, class_level, subject, published)")
      .in("id", [...counts.keys()])
      .eq("courses.published", true);
    const byCourse = new Map<string, Group>();
    for (const l of lessons ?? []) {
      const c = (Array.isArray(l.courses) ? l.courses[0] : l.courses) as Group["course"] | null;
      if (!c) continue;
      if (!byCourse.has(c.id)) byCourse.set(c.id, { course: c, lessons: [] });
      byCourse.get(c.id)!.lessons.push({ id: l.id, title: l.title, order_index: l.order_index, count: counts.get(l.id) ?? 0 });
    }
    for (const g of byCourse.values()) {
      g.lessons.sort((a, b) => a.order_index - b.order_index);
      groups.push(g);
    }
  }

  return (
    <div className="w-full">
      <section className="bg-mint">
        <Container width="wide" className="grid items-center gap-6 py-10 md:grid-cols-[1fr_auto] md:py-14">
          <div>
            <h1 className="text-4xl font-semibold sm:text-5xl">Practice makes <span className="highlight">perfect</span></h1>
            <p className="mt-3 max-w-2xl text-lg text-muted">Pick a unit and test yourself. Every question shows the right answer instantly, and you can retry the ones you miss.</p>
          </div>
          <QuizIllustration className="hidden w-48 md:block" />
        </Container>
      </section>
      <Container width="wide" className="py-10 md:py-14">
        {books[0] && (
          <div className="mb-12">
            <BookSpotlight book={books[0]} size="compact" />
          </div>
        )}
        {groups.length ? (
          <div className="space-y-12">
            {groups.map((g) => (
              <section key={g.course.id} aria-labelledby={`c-${g.course.id}`}>
                <div className="flex flex-wrap items-center gap-2">
                  {g.course.class_level && <Badge tone="warm">Class {g.course.class_level}</Badge>}
                  {g.course.subject && <Badge tone="brand">{subjectName(g.course.subject)}</Badge>}
                </div>
                <h2 id={`c-${g.course.id}`} className="mt-2 text-2xl font-semibold sm:text-3xl">{g.course.title}</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.lessons.map((l) => (
                    <li key={l.id}>
                      <Link href={`/courses/${g.course.slug}/lessons/${l.id}/quiz`} className="group flex h-full flex-col justify-between gap-4 rounded-3xl border border-line bg-surface p-5 no-underline shadow-[var(--shadow-card)] hover:border-brand hover:shadow-[var(--shadow-lift)]">
                        <span className="text-lg font-semibold leading-snug text-ink group-hover:text-brand">{l.title}</span>
                        <span className="flex items-center justify-between">
                          <Badge tone="brand"><Sparkles aria-hidden="true" className="h-3.5 w-3.5" />{l.count} questions</Badge>
                          <ArrowRight aria-hidden="true" className="h-5 w-5 text-muted group-hover:translate-x-1 group-hover:text-brand" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-surface p-10 text-center shadow-[var(--shadow-card)]">
            <h2 className="text-2xl font-semibold">Quizzes are on their way</h2>
            <p className="mt-2 text-muted">Meanwhile, watch the lessons and read the notes in each course.</p>
            <Link href="/courses" className={buttonStyles({ className: "mt-6" })}>Browse courses</Link>
          </div>
        )}
      </Container>
    </div>
  );
}
