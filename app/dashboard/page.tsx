import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, CheckCircle2, Download, LogOut, Sparkles, Target, UserRound } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/auth/actions";
import { Container } from "@/components/ui/Container";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { SubmitButton } from "@/components/ui/submit-button";
import { buttonStyles } from "@/components/ui/button-styles";
import { getBestScores } from "@/lib/study-data";
import { books } from "@/lib/books";
import { BookPromo } from "@/components/BookSpotlight";
import { getOwnedBookSlugs } from "@/lib/orders";

export const metadata: Metadata = { title: "My dashboard" };

type Course = { id: string; slug: string; title: string; thumbnail_url: string | null };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: enrollments }, scores, owned] = await Promise.all([
    supabase.from("profiles").select("full_name, class_level").eq("id", user.id).single(),
    supabase.from("enrollments").select("id, courses:course_id (id, slug, title, thumbnail_url)").eq("user_id", user.id),
    getBestScores(user.id),
    getOwnedBookSlugs(supabase, user.id),
  ]);
  const ownedBooks = books.filter((b) => owned.has(b.slug));
  const promoBooks = books.filter((b) => !owned.has(b.slug));

  const courses: Course[] = (enrollments ?? [])
    .map((e) => (Array.isArray(e.courses) ? e.courses[0] : e.courses) as Course | null)
    .filter((c): c is Course => Boolean(c));
  const courseIds = courses.map((c) => c.id);

  const progress: Record<string, { total: number; done: number; nextId: string | null }> = {};
  let unitsDone = 0;
  const lessonInfo = new Map<string, { title: string; courseSlug: string }>();
  if (courseIds.length) {
    const [{ data: lessons }, { data: done }] = await Promise.all([
      supabase.from("lessons").select("id, title, course_id, order_index").in("course_id", courseIds).order("order_index"),
      supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("completed", true),
    ]);
    const doneSet = new Set(done?.map((d) => d.lesson_id));
    courseIds.forEach((id) => (progress[id] = { total: 0, done: 0, nextId: null }));
    const slugById = new Map(courses.map((c) => [c.id, c.slug]));
    lessons?.forEach((l) => {
      lessonInfo.set(l.id, { title: l.title, courseSlug: slugById.get(l.course_id) ?? "" });
      const p = progress[l.course_id];
      if (!p) return;
      p.total += 1;
      if (doneSet.has(l.id)) { p.done += 1; unitsDone += 1; } else if (!p.nextId) p.nextId = l.id;
    });
  }

  const pct = (id: string) => (progress[id]?.total ? Math.round((progress[id].done / progress[id].total) * 100) : 0);
  const resume = courses.find((c) => pct(c.id) > 0 && pct(c.id) < 100 && progress[c.id].nextId) ?? courses.find((c) => progress[c.id]?.nextId);
  const quizzesTaken = scores.recent.length;
  const avg = quizzesTaken ? Math.round(scores.recent.reduce((a, r) => a + (r.score / r.total) * 100, 0) / quizzesTaken) : null;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0];

  // Recent quiz attempts (with lesson titles where known)
  const recentAttempts = scores.recent.slice(0, 5);
  const missing = recentAttempts.map((a) => a.lesson_id).filter((id) => !lessonInfo.has(id));
  if (missing.length) {
    const { data: extra } = await supabase.from("lessons").select("id, title, courses!inner(slug)").in("id", missing);
    extra?.forEach((l) => {
      const c = (Array.isArray(l.courses) ? l.courses[0] : l.courses) as { slug: string } | null;
      lessonInfo.set(l.id, { title: l.title, courseSlug: c?.slug ?? "" });
    });
  }

  const stats = [
    { icon: BookOpen, label: "Courses", value: String(courses.length) },
    { icon: CheckCircle2, label: "Units completed", value: String(unitsDone) },
    { icon: Sparkles, label: "Quizzes taken", value: String(quizzesTaken) },
    { icon: Target, label: "Average score", value: avg === null ? "—" : `${avg}%` },
  ];

  return (
    <div className="w-full">
      <section className="bg-brand-deep text-white">
        <Container width="wide" className="py-10 md:py-14">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-marigold">My dashboard</p>
              <h1 className="mt-2 text-4xl font-semibold text-white sm:text-5xl">{firstName ? `Welcome back, ${firstName}!` : "Welcome back!"}</h1>
              <p className="mt-2 text-[#CFE3D3]">{profile?.class_level && profile.class_level !== "other" ? `Class ${profile.class_level} · ` : ""}Every unit you finish brings you closer to the exam.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/dashboard/profile" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold text-white no-underline ring-1 ring-inset ring-white/30 hover:bg-white/10">
                <UserRound aria-hidden="true" className="h-4 w-4" /> Profile
              </Link>
              <form action={logout}>
                <SubmitButton variant="ghost" size="sm" pendingText="Logging out..." className="text-white hover:bg-white/10">
                  <LogOut aria-hidden="true" className="h-4 w-4" /> Log out
                </SubmitButton>
              </form>
            </div>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/[0.08] p-4 ring-1 ring-inset ring-white/10">
                <dt className="flex items-center gap-2 text-sm text-[#CFE3D3]"><s.icon aria-hidden="true" className="h-4 w-4 text-marigold" />{s.label}</dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-white">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container width="wide" className="space-y-14 py-10 md:py-14">
        {promoBooks.length > 0 && <BookPromo books={promoBooks} size="compact" />}

        {resume && progress[resume.id]?.nextId && (
          <section aria-labelledby="resume-title" className="flex flex-col gap-5 rounded-3xl bg-marigold-soft p-6 sm:flex-row sm:items-center sm:p-8">
            <ProgressRing value={pct(resume.id)} size={84} stroke={9} label={`${pct(resume.id)}% of ${resume.title} complete`} />
            <div className="flex-1">
              <h2 id="resume-title" className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-marigold-ink">Continue where you left off</h2>
              <p className="mt-1 font-display text-2xl font-semibold">{lessonInfo.get(progress[resume.id].nextId!)?.title}</p>
              <p className="text-marigold-ink">{resume.title}</p>
            </div>
            <Link href={`/courses/${resume.slug}/lessons/${progress[resume.id].nextId}`} className={buttonStyles({ size: "lg" })}>
              Continue <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </section>
        )}

        <section aria-labelledby="courses-title">
          <h2 id="courses-title" className="text-3xl font-semibold">My courses</h2>
          {courses.length ? (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface no-underline shadow-[var(--shadow-card)] hover:-translate-y-0.5 hover:border-brand hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0"
                  >
                    <span className="relative block aspect-video bg-sand">
                      {c.thumbnail_url && <Image src={c.thumbnail_url} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />}
                    </span>
                    <span className="flex flex-1 items-center gap-4 p-5">
                      <ProgressRing value={pct(c.id)} size={60} stroke={7} label={`${pct(c.id)}% complete`} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-semibold leading-snug text-ink group-hover:text-brand">{c.title}</span>
                        <span className="block text-sm text-muted">{progress[c.id]?.done ?? 0} of {progress[c.id]?.total ?? 0} units</span>
                      </span>
                    </span>
                    <span className="px-5 pb-5">
                      <span aria-hidden="true" className={buttonStyles({ variant: "secondary", fullWidth: true, className: "group-hover:ring-brand group-hover:text-brand" })}>
                        {pct(c.id) === 100 ? "Revise" : pct(c.id) > 0 ? "Continue" : "Start"} <ArrowRight className="h-4 w-4" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 rounded-3xl bg-surface p-10 text-center shadow-[var(--shadow-card)]">
              <p className="font-display text-2xl font-semibold">No courses yet</p>
              <p className="mt-2 text-muted">Pick a course for your class and press &ldquo;Enrol free&rdquo; to see it here.</p>
              <Link href="/courses" className={buttonStyles({ className: "mt-6" })}>Browse courses</Link>
            </div>
          )}
        </section>

        <section aria-labelledby="scores-title">
          <h2 id="scores-title" className="text-3xl font-semibold">Recent quiz scores</h2>
          {recentAttempts.length ? (
            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-[var(--shadow-card)]">
              {recentAttempts.map((a, i) => {
                const info = lessonInfo.get(a.lesson_id);
                const p = Math.round((a.score / a.total) * 100);
                return (
                  <li key={`${a.lesson_id}-${i}`} className="flex items-center gap-4 p-4 sm:px-6">
                    <span className={`flex h-12 w-14 shrink-0 items-center justify-center rounded-xl font-bold ${p >= 80 ? "bg-success-soft text-success" : p >= 50 ? "bg-marigold-soft text-marigold-ink" : "bg-coral-soft text-coral"}`}>{p}%</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{info?.title ?? "Quiz"}</span>
                      <span className="block text-sm text-muted">{a.score} of {a.total} correct · {new Date(a.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                    </span>
                    {info?.courseSlug && (
                      <Link href={`/courses/${info.courseSlug}/lessons/${a.lesson_id}/quiz`} className={buttonStyles({ variant: "ghost", size: "sm" })}>
                        Retry<span className="sr-only"> {info.title} quiz</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-6 rounded-3xl bg-surface p-8 text-center shadow-[var(--shadow-card)]">
              <p className="text-muted">Take a quiz and your scores will show up here.</p>
              <Link href="/practice" className={buttonStyles({ variant: "warm", className: "mt-5" })}>Find a quiz</Link>
            </div>
          )}
        </section>

        {/* Purchased books: paid orders read with the user's own client (RLS), downloads checked again on the server. */}
        <section id="my-books" aria-labelledby="library-title" className="scroll-mt-24">
          <h2 id="library-title" className="text-3xl font-semibold">My Books</h2>
          {ownedBooks.length ? (
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {ownedBooks.map((b) => {
                const paidAt = owned.get(b.slug);
                return (
                  <li key={b.slug} className="flex gap-4 rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)]">
                    <Image src={b.cover.src} alt="" width={96} height={96} className="h-24 w-24 shrink-0 rounded-xl" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <h3 className="font-semibold leading-snug">{b.shortName}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {b.title} · {b.session}
                        {paidAt && <> · Bought {new Date(paidAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</>}
                      </p>
                      <a href={`/api/books/${b.slug}/download`} className={buttonStyles({ size: "sm", className: "mt-3 self-start" })}>
                        <Download aria-hidden="true" className="h-4 w-4" /> Download PDF
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col gap-4 rounded-3xl bg-mint p-6 sm:flex-row sm:items-center">
              <BookOpen aria-hidden="true" className="h-10 w-10 shrink-0 text-brand" />
              <div className="flex-1">
                <p className="font-semibold">Your books will appear here</p>
                <p className="mt-1 text-muted">Books you buy will be available to download from this page.</p>
              </div>
              <Link href="/books" className={buttonStyles({ variant: "secondary" })}>See our books</Link>
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
