import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, BookOpenText, Circle, Clock, Download, ExternalLink, FileText, Layers, Play, Sparkles } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { toggleLessonProgress } from "@/app/courses/actions";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/button-styles";
import { MarkCompleteButton } from "@/components/MarkCompleteButton";
import { BookLaunchBanner } from "@/components/BookLaunchBanner";
import { BookPromoCard } from "@/components/BookPromoCard";
import { StudyTracker } from "@/components/StudyTracker";
import { NotesRenderer } from "@/components/notes/NotesRenderer";
import { NotesToc } from "@/components/notes/NotesToc";
import { ReadingProgress } from "@/components/notes/ReadingProgress";
import { AdSlot } from "@/components/ads/AdSlot";
import { VideoSoonIllustration } from "@/components/Illustrations";
import { getPublicLesson } from "@/lib/lesson-data";
import { getLessonNotes, getLessonQuestions } from "@/lib/study-data";
import { keyTerms, notesExcerpt, notesToc, parseNotes, readingMinutes } from "@/lib/notes";
import { parseResources, resourceHref } from "@/lib/lesson-resources";
import { getYouTubeVideo } from "@/lib/youtube";
import { bookForCourse } from "@/lib/books";
import { subjectName } from "@/lib/subjects";

type Props = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) return { title: "Lesson not found", robots: { index: false } };
  const notes = await getLessonNotes(lessonId);
  const canonical = `/courses/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}`;
  const subject = subjectName(data.course.subject);
  return {
    title: notes ? `${data.lesson.title}: Notes and Quiz` : data.lesson.title,
    description: notes
      ? `Class ${data.course.class_level} ${subject} revision notes for ${data.lesson.title}. ${notesExcerpt(notes, 110)}`
      : `${data.lesson.title}: video lesson for ${data.course.title}.`,
    alternates: { canonical },
    // Lessons with written notes are real study pages; video-only lessons stay out of search.
    robots: notes ? undefined : { index: false, follow: true },
  };
}

export default async function LessonPage({ params }: Props) {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) notFound();
  const { course, lesson, siblings, position, previous, next } = data;

  const supabase = await createClient();
  const [{ data: { user } }, notesBody, questions] = await Promise.all([
    supabase.auth.getUser(),
    getLessonNotes(lesson.id),
    getLessonQuestions(lesson.id),
  ]);

  let isCompleted = false;
  if (user) {
    const { data: progress } = await supabase.from("lesson_progress").select("completed").eq("user_id", user.id).eq("lesson_id", lesson.id).maybeSingle();
    isCompleted = Boolean(progress?.completed);
  }

  async function handleToggleComplete(formData: FormData) {
    "use server";
    const current = formData.get("completed") === "true";
    await toggleLessonProgress(lessonId, !current, `/courses/${slug}/lessons/${lessonId}`);
  }

  const video = getYouTubeVideo(lesson.youtube_url);
  const resources = parseResources(lesson.pdf_url);
  const blocks = parseNotes(notesBody);
  const toc = notesToc(blocks);
  const terms = keyTerms(blocks);
  const base = `/courses/${slug}/lessons/${lesson.id}`;
  const courseHref = `/courses/${slug}`;
  const book = bookForCourse(slug);
  const chapters = blocks.filter((b) => b.type === "heading" && b.level === 1).length;

  const sections = [
    { href: "#video", label: "Video" },
    ...(notesBody ? [{ href: "#notes", label: "Notes" }] : []),
    ...(questions.length ? [{ href: `${base}/quiz`, label: "Quiz" }] : []),
    ...(terms.length >= 4 ? [{ href: `${base}/flashcards`, label: "Flashcards" }] : []),
    ...(resources.length ? [{ href: "#downloads", label: "Downloads" }] : []),
  ];

  return (
    <div className="w-full">
      <StudyTracker href={base} title={lesson.title} course={course.title} />
      {notesBody && <ReadingProgress targetId="notes" />}

      {/* Header */}
      <section className="border-b border-line bg-surface">
        <Container width="wide" className="pb-0 pt-6 md:pt-8">
          <Breadcrumb items={[{ label: "Courses", href: "/courses" }, { label: course.title, href: courseHref }, { label: lesson.title }]} />
          <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-brand">
            Unit {position + 1} of {siblings.length}
          </p>
          <h1 className="mt-2 max-w-4xl text-3xl font-semibold sm:text-[2.75rem]">{lesson.title}</h1>
          <ul className="mt-4 flex flex-wrap gap-2">
            {video ? <Badge tone="outline"><Play aria-hidden="true" className="h-3.5 w-3.5" />{lesson.duration_min ? `${lesson.duration_min} min video` : "Video lesson"}</Badge> : <Badge tone="warm"><Clock aria-hidden="true" className="h-3.5 w-3.5" />Video coming soon</Badge>}
            {notesBody && <Badge tone="brand"><BookOpenText aria-hidden="true" className="h-3.5 w-3.5" />{readingMinutes(notesBody)} min read{chapters > 1 ? ` · ${chapters} chapters` : ""}</Badge>}
            {questions.length > 0 && <Badge tone="brand"><Sparkles aria-hidden="true" className="h-3.5 w-3.5" />{questions.length} quiz questions</Badge>}
          </ul>
          {/* Section tabs */}
          <nav aria-label="In this unit" className="-mx-4 mt-6 overflow-x-auto px-4">
            <ul className="flex gap-1">
              {sections.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="inline-flex min-h-12 items-center whitespace-nowrap border-b-[3px] border-transparent px-4 font-semibold text-muted no-underline hover:border-marigold hover:text-ink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>

      <Container width="wide" className="grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-10">
        <div className="min-w-0 space-y-10">
          {/* Video */}
          <section id="video" aria-label="Video lesson" className="scroll-mt-24">
            {video ? (
              <a href={video.url} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-3xl bg-ink no-underline shadow-[var(--shadow-lift)]">
                <span className="relative block aspect-video">
                  <Image src={`https://i.ytimg.com/vi_webp/${video.id}/hqdefault.webp`} alt="" fill priority sizes="(max-width: 1024px) 100vw, 760px" className="object-cover opacity-90 group-hover:opacity-100" />
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-marigold text-ink shadow-[var(--shadow-lift)] group-hover:scale-110 motion-reduce:group-hover:scale-100">
                      <Play className="ml-1 h-9 w-9" fill="currentColor" />
                    </span>
                  </span>
                </span>
                <span className="flex min-h-14 items-center justify-between gap-3 px-5 py-3 font-semibold text-white">
                  Watch this lesson on YouTube
                  <ExternalLink aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-3xl bg-marigold-soft p-6 text-center sm:flex-row sm:text-left">
                <VideoSoonIllustration className="w-40 shrink-0" />
                <div>
                  <h2 className="text-2xl font-semibold">Video coming soon</h2>
                  <p className="mt-2 text-marigold-ink">
                    The video for this unit is on its way. You don&apos;t have to wait: read the notes below{questions.length ? " and test yourself with the quiz" : ""}.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                    {notesBody && <a href="#notes" className={buttonStyles({ size: "sm" })}>Read the notes</a>}
                    {questions.length > 0 && <Link href={`${base}/quiz`} className={buttonStyles({ variant: "secondary", size: "sm" })}>Take the quiz</Link>}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Notes */}
          {notesBody ? (
            <section id="notes" aria-labelledby="notes-title" className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand">Revision notes</p>
                  <h2 id="notes-title" className="mt-1 text-3xl font-semibold">Notes for this unit</h2>
                </div>
                {terms.length >= 4 && (
                  <Link href={`${base}/flashcards`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    <Layers aria-hidden="true" className="h-4 w-4" /> {terms.length} flashcards
                  </Link>
                )}
              </div>

              {toc.length > 2 && (
                <details className="mt-5 rounded-2xl bg-surface p-1 shadow-[var(--shadow-card)] lg:hidden">
                  <summary className="flex min-h-12 items-center px-4 font-semibold">Contents ({toc.length})</summary>
                  <div className="px-2 pb-3"><NotesToc entries={toc} /></div>
                </details>
              )}

              <article className="mt-6 rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8">
                <NotesRenderer
                  blocks={blocks}
                  afterChapter={(i) =>
                    i === 0 || i === 2 ? (
                      <>
                        {questions.length > 0 && i === 0 && chapters > 1 && (
                          <QuizNudge href={`${base}/quiz`} />
                        )}
                        <AdSlot pathname={base} />
                      </>
                    ) : null
                  }
                />
              </article>

              {questions.length > 0 && (
                <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl bg-brand-deep p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div>
                    <p className="font-display text-2xl font-semibold text-white">Finished reading? Test yourself.</p>
                    <p className="mt-1 text-[#CFE3D3]">{questions.length} questions with instant answers. It takes about {Math.max(3, Math.round(questions.length / 4))} minutes.</p>
                  </div>
                  <Link href={`${base}/quiz`} className={buttonStyles({ variant: "warm", size: "lg", className: "shrink-0" })}>
                    Start the quiz <ArrowRight aria-hidden="true" className="h-5 w-5" />
                  </Link>
                </div>
              )}
            </section>
          ) : null}

          {/* Downloads */}
          {resources.length > 0 && (
            <section id="downloads" aria-labelledby="downloads-title" className="scroll-mt-24">
              <h2 id="downloads-title" className="text-2xl font-semibold">Downloads</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {resources.map((r, i) => {
                  const { href, canDownload } = resourceHref(r, lesson.title);
                  return (
                    <li key={i}>
                      <a href={href} download={canDownload || undefined} target={canDownload ? undefined : "_blank"} rel={canDownload ? undefined : "noopener noreferrer"}
                        className="group flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface p-4 no-underline shadow-[var(--shadow-card)] hover:border-brand">
                        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coral-soft text-coral"><FileText className="h-5 w-5" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink">{r.label || "Lesson PDF"}</span>
                          <span className="block text-sm text-muted">{canDownload ? "PDF · Download" : "Opens in a new tab"}</span>
                        </span>
                        {canDownload ? <Download aria-hidden="true" className="h-5 w-5 text-brand" /> : <ExternalLink aria-hidden="true" className="h-5 w-5 text-brand" />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Progress + navigation */}
          <section aria-label="Your progress" className="rounded-3xl bg-mint p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold text-brand-deep">
                {user ? (isCompleted ? "You've completed this unit. Nice!" : "Done with this unit? Mark it complete.") : "Log in to mark units complete and save your progress."}
              </p>
              {user ? (
                <form action={handleToggleComplete} className="sm:shrink-0">
                  <input type="hidden" name="completed" value={String(isCompleted)} />
                  <MarkCompleteButton isCompleted={isCompleted} />
                </form>
              ) : (
                <Link href="/login" className={buttonStyles({ variant: "secondary", size: "lg", className: "whitespace-nowrap" })}>
                  <Circle aria-hidden="true" className="h-5 w-5" /> Mark as complete
                </Link>
              )}
            </div>
          </section>

          <nav aria-label="Unit navigation" className="grid gap-3 sm:grid-cols-2">
            <Link href={previous ? `/courses/${slug}/lessons/${previous.id}` : courseHref} className="group flex min-h-20 flex-col justify-center rounded-2xl border border-line bg-surface px-5 py-3 no-underline shadow-[var(--shadow-card)] hover:border-brand">
              <span className="inline-flex items-center gap-1 text-sm text-muted"><ArrowLeft aria-hidden="true" className="h-4 w-4" />{previous ? "Previous unit" : "Back to"}</span>
              <span className="line-clamp-2 font-semibold text-ink group-hover:text-brand">{previous ? previous.title : "Course overview"}</span>
            </Link>
            <Link href={next ? `/courses/${slug}/lessons/${next.id}` : courseHref} className="group flex min-h-20 flex-col justify-center rounded-2xl bg-brand px-5 py-3 text-right no-underline shadow-[0_3px_0_var(--brand-deep)] hover:bg-brand-deep">
              <span className="inline-flex items-center justify-end gap-1 text-sm text-[#CFE3D3]">{next ? "Next unit" : "All done!"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
              <span className="line-clamp-2 font-semibold text-white">{next ? next.title : "Back to the course"}</span>
            </Link>
          </nav>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {book && <BookPromoCard book={book} />}
          <BookLaunchBanner placement="lessonPages" course={course} />
          {toc.length > 2 && (
            <div className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl bg-surface p-4 shadow-[var(--shadow-card)] lg:block">
              <p className="px-2 font-display text-lg font-semibold">In these notes</p>
              <div className="mt-2"><NotesToc entries={toc} /></div>
            </div>
          )}
        </aside>
      </Container>
    </div>
  );
}

function QuizNudge({ href }: { href: string }) {
  return (
    <aside className="my-10 flex flex-col gap-3 rounded-2xl bg-marigold-soft p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-semibold text-marigold-ink">Quick check: how much of this chapter do you remember?</p>
      <Link href={href} className={buttonStyles({ variant: "warm", size: "sm", className: "shrink-0" })}>Try the quiz</Link>
    </aside>
  );
}
