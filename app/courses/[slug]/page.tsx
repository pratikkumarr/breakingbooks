import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpenText, Check, Clock, FileText, PlayCircle, Sparkles } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { enrollInCourse } from "@/app/courses/actions";
import { EnrollButton } from "./EnrollButton";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { buttonStyles } from "@/components/ui/button-styles";
import { BookLaunchBanner } from "@/components/BookLaunchBanner";
import { BookPromoCard } from "@/components/BookPromoCard";
import { subjectName } from "@/lib/subjects";
import { formatMinutes, plural } from "@/lib/format";
import { getBestScores, getStudyCounts } from "@/lib/study-data";
import { getYouTubeVideo } from "@/lib/youtube";
import { bookForCourse } from "@/lib/books";

const getPublicCourse = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, description, thumbnail_url, class_level, subject")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data;
});

const getCourseLessons = cache(async (courseId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select("id, title, order_index, duration_min, youtube_url, pdf_url")
    .eq("course_id", courseId)
    .order("order_index", { ascending: true });
  return data ?? [];
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) return { title: "Course not found", robots: { index: false } };
  const lessons = await getCourseLessons(course.id);
  const canonical = `/courses/${encodeURIComponent(slug)}`;
  const description =
    course.description?.slice(0, 160) ||
    `Free ${subjectName(course.subject)} Class ${course.class_level} notes, video lessons and quizzes.`;
  return {
    title: course.title,
    description,
    alternates: { canonical },
    openGraph: { url: canonical, title: course.title, description, images: course.thumbnail_url ? [course.thumbnail_url] : ["/share-image.png"] },
    robots: lessons.length === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) notFound();

  const supabase = await createClient();
  const lessons = await getCourseLessons(course.id);
  const lessonIds = lessons.map((l) => l.id);
  const { notes, quizCounts } = await getStudyCounts(lessonIds.join(","));

  const { data: { user } } = await supabase.auth.getUser();
  let isEnrolled = false;
  const completed = new Set<string>();
  let best = new Map<string, { score: number; total: number; percent: number }>();
  if (user) {
    const [{ data: enrollment }, { data: progress }, scores] = await Promise.all([
      supabase.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", course.id).maybeSingle(),
      supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("completed", true).in("lesson_id", lessonIds.length ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
      getBestScores(user.id, lessonIds),
    ]);
    isEnrolled = Boolean(enrollment);
    progress?.forEach((p) => completed.add(p.lesson_id));
    best = scores.best;
  }

  async function handleEnroll() {
    "use server";
    const sb = await createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) redirect("/login");
    await enrollInCourse(course!.id, `/courses/${slug}`);
  }

  const totalMinutes = lessons.reduce((a, l) => a + (l.duration_min || 0), 0);
  const totalQuestions = Array.from(quizCounts.values()).reduce((a, n) => a + n, 0);
  const doneCount = lessons.filter((l) => completed.has(l.id)).length;
  const percent = lessons.length ? (doneCount / lessons.length) * 100 : 0;
  const next = lessons.find((l) => !completed.has(l.id)) ?? lessons[0];
  const nextIndex = next ? lessons.indexOf(next) : -1;
  const book = bookForCourse(slug);

  return (
    <div className="w-full">
      <section className="bg-mint">
        <Container width="wide" className="py-8 md:py-12">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Courses", href: "/courses" }, { label: course.title }]} />
          <div className="mt-6 grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
            <div>
              <div className="flex flex-wrap gap-2">
                {course.class_level && <Badge tone="warm">Class {course.class_level}</Badge>}
                {course.subject && <Badge tone="brand">{subjectName(course.subject)}</Badge>}
                <Badge tone="outline">Free</Badge>
              </div>
              <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{course.title}</h1>
              {course.description && <p className="mt-4 max-w-2xl whitespace-pre-wrap text-lg text-muted">{course.description}</p>}
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem] font-semibold">
                <li className="flex items-center gap-1.5"><BookOpenText aria-hidden="true" className="h-5 w-5 text-brand" />{plural(lessons.length, "unit")}</li>
                {totalMinutes > 0 && <li className="flex items-center gap-1.5"><Clock aria-hidden="true" className="h-5 w-5 text-brand" />{formatMinutes(totalMinutes)} of video</li>}
                {totalQuestions > 0 && <li className="flex items-center gap-1.5"><Sparkles aria-hidden="true" className="h-5 w-5 text-brand" />{totalQuestions} quiz questions</li>}
              </ul>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                {next && (
                  <Link href={`/courses/${slug}/lessons/${next.id}`} className={buttonStyles({ size: "lg" })}>
                    {doneCount === 0 ? "Start with unit 1" : doneCount === lessons.length ? "Revise from unit 1" : `Continue: unit ${nextIndex + 1}`}
                    <ArrowRight aria-hidden="true" className="h-5 w-5" />
                  </Link>
                )}
                <form action={handleEnroll}><EnrollButton isEnrolled={isEnrolled} /></form>
              </div>
              {!user && (
                <p className="mt-3 text-sm text-muted">
                  Everything here is free without an account. <Link href="/signup" className="font-semibold text-brand underline underline-offset-4">Join free</Link> to track progress and save quiz scores.
                </p>
              )}
            </div>
            <div className="relative">
              {course.thumbnail_url ? (
                <div className="relative aspect-video overflow-hidden rounded-3xl shadow-[var(--shadow-lift)]">
                  <Image src={course.thumbnail_url} alt="" fill priority sizes="(max-width: 768px) 100vw, 480px" className="object-cover" />
                </div>
              ) : null}
              {user && isEnrolled && lessons.length > 0 && (
                <div className="absolute -bottom-6 right-4 flex items-center gap-3 rounded-2xl bg-surface p-3 pr-5 shadow-[var(--shadow-lift)]">
                  <ProgressRing value={percent} size={56} stroke={6} label={`${Math.round(percent)}% of course complete`} />
                  <p className="text-sm"><span className="block font-bold">{doneCount} of {lessons.length}</span><span className="text-muted">units done</span></p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      <Container width="wide" className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="units-title">
          <h2 id="units-title" className="text-3xl font-semibold">What you&apos;ll study</h2>
          <p className="mt-1 text-muted">Open a unit to watch, read the notes and take its quiz.</p>
          {lessons.length ? (
            <ol className="mt-6 space-y-3">
              {lessons.map((l, i) => {
                const done = completed.has(l.id);
                const hasVideo = Boolean(getYouTubeVideo(l.youtube_url));
                const hasNotes = notes.has(l.id);
                const qCount = quizCounts.get(l.id) ?? 0;
                const score = best.get(l.id);
                return (
                  <li key={l.id}>
                    <Link
                      href={`/courses/${slug}/lessons/${l.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 no-underline shadow-[var(--shadow-card)] hover:border-brand hover:shadow-[var(--shadow-lift)] sm:p-5"
                    >
                      <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-semibold ${done ? "bg-brand text-on-brand" : "bg-marigold-soft text-marigold-ink"}`}>
                        {done ? <Check className="h-6 w-6" /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold leading-snug text-ink group-hover:text-brand">
                          <span className="sr-only">Unit {i + 1}: </span>{l.title}
                        </span>
                        <span className="mt-1.5 flex flex-wrap gap-1.5">
                          {hasVideo ? (
                            <Badge tone="outline"><PlayCircle aria-hidden="true" className="h-3.5 w-3.5" />{l.duration_min ? `${l.duration_min} min` : "Video"}</Badge>
                          ) : (
                            <Badge tone="warm"><Clock aria-hidden="true" className="h-3.5 w-3.5" />Video coming soon</Badge>
                          )}
                          {hasNotes && <Badge tone="brand"><FileText aria-hidden="true" className="h-3.5 w-3.5" />Notes</Badge>}
                          {qCount > 0 && <Badge tone="brand"><Sparkles aria-hidden="true" className="h-3.5 w-3.5" />{qCount} quiz Qs</Badge>}
                          {score && <Badge tone="warm">Best {score.percent}%</Badge>}
                          {done && <Badge tone="brand">Completed</Badge>}
                        </span>
                      </span>
                      <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted group-hover:translate-x-1 group-hover:text-brand" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-6 rounded-3xl bg-surface p-10 text-center text-muted shadow-[var(--shadow-card)]">Units for this course are being prepared. Check back soon!</p>
          )}
        </section>

        <aside className="space-y-6 lg:pt-14">
          {book && <BookPromoCard book={book} />}
          <BookLaunchBanner placement="coursePages" course={course} />
        </aside>
      </Container>
    </div>
  );
}
