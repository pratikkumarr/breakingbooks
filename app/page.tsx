import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { ArrowRight, BookOpenText, CheckCircle2, ChevronDown, ExternalLink, PlayCircle, Sparkles, Trophy } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/button-styles";
import { CourseCard } from "@/components/CourseCard";
import { ContinueCard } from "@/components/home/ContinueCard";
import { HeroIllustration } from "@/components/Illustrations";
import { BookRibbon, BookSpotlight } from "@/components/BookSpotlight";
import { CLASS_LEVELS } from "@/lib/subjects";
import { books } from "@/lib/books";
import { CONTENT_TAG, CONTENT_TTL } from "@/lib/content-tag";
import { teacherName } from "@/lib/people";
import { youtubeChannel } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Breaking Books: free CBSE IT and AI notes, videos and quizzes" },
  description:
    "Free CBSE Class 9-12 study material: chapter-wise notes, video lessons and practice quizzes for Information Technology (402) and Artificial Intelligence (417, 843).",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: "Breaking Books", description: "Free CBSE IT and AI notes, videos and quizzes.", images: ["/share-image.png"] },
};

const classTiles: Record<string, { blurb: string; tone: string }> = {
  "9": { blurb: "Build strong basics", tone: "bg-mint" },
  "10": { blurb: "Board exam year", tone: "bg-marigold-soft" },
  "11": { blurb: "Senior secondary", tone: "bg-[#E8EEF7]" },
  "12": { blurb: "Board exam year", tone: "bg-coral-soft" },
};

const steps = [
  { icon: PlayCircle, title: "Watch", text: "Short, clear video lessons on YouTube for every unit." },
  { icon: BookOpenText, title: "Read the notes", text: "Chapter notes in simple points and tables, made for revision." },
  { icon: Sparkles, title: "Test yourself", text: "Quick quizzes with instant answers show what you really know." },
  { icon: Trophy, title: "Track progress", text: "Join free to save your scores and see your progress grow." },
];

const faqs = [
  { q: "Is Breaking Books really free?", a: "Yes. All notes, video lessons and quizzes on this website are free to use. Our PDF books are optional extras for students who want more practice." },
  { q: "Do I need an account?", a: "No. You can read notes, watch lessons and take quizzes without an account. A free account lets you enrol in courses, mark lessons complete and save your quiz scores." },
  { q: "Which syllabus do you follow?", a: "We follow the current CBSE syllabus for each subject and session. Always check your school and the official CBSE website for the latest notices." },
  { q: "How should I use the quizzes?", a: "Read a chapter's notes first, then take its quiz. Review the questions you got wrong, read that part of the notes again and retry only those questions." },
];

export default async function Home() {
  const supabase = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { fetch: (url, options) => fetch(url, { ...options, next: { revalidate: CONTENT_TTL, tags: [CONTENT_TAG] } }) },
  });
  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, title, description, thumbnail_url, subject, class_level")
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(3);

  const book = books[0];

  return (
    <div className="w-full overflow-x-clip">
      {book && <BookRibbon book={book} />}

      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative">
        <Container width="wide" className="grid items-center gap-8 pb-10 pt-10 md:grid-cols-[1.15fr_1fr] md:pb-16 md:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-marigold-soft px-4 py-1.5 text-sm font-bold text-marigold-ink">
              <Sparkles aria-hidden="true" className="h-4 w-4" /> Free for every CBSE student
            </p>
            <h1 id="hero-title" className="mt-5 text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl xl:text-7xl">
              <span className="text-ink">Welcome to </span>
              <span className="highlight whitespace-nowrap text-brand">Breaking Books</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
              Notes, video lessons and quizzes for CBSE Information Technology and Artificial Intelligence, Classes 9 to 12. Study a chapter in minutes, then prove it with a quiz.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/courses" className={buttonStyles({ size: "lg" })}>
                Start studying free <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Link>
              <Link href="/practice" className={buttonStyles({ variant: "warm", size: "lg" })}>
                Take a quick quiz
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem] font-semibold text-ink">
              {["Chapter notes", "Video lessons", "Practice quizzes", "No sign-up needed"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 aria-hidden="true" className="h-5 w-5 text-brand" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto hidden w-full max-w-md md:block md:max-w-none">
            <HeroIllustration className="w-full" />
          </div>
        </Container>
        {/* Book spotlight sits above the continue card */}
        {book && (
          <Container width="wide" className="pb-6">
            <BookSpotlight book={book} />
          </Container>
        )}
        <Container width="wide" className="pb-6">
          <ContinueCard />
        </Container>
      </section>

      {/* Pick your class */}
      <section aria-labelledby="class-title" className="py-12 md:py-16">
        <Container width="wide">
          <h2 id="class-title" className="text-3xl font-semibold sm:text-4xl">Which class are you in?</h2>
          <p className="mt-2 text-lg text-muted">Pick your class to see its courses.</p>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CLASS_LEVELS.map((level) => (
              <li key={level}>
                <Link
                  href={`/courses?class=${level}`}
                  className={`group flex min-h-36 flex-col justify-between rounded-3xl p-5 no-underline shadow-[var(--shadow-card)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0 ${classTiles[level].tone}`}
                >
                  <span className="text-sm font-bold uppercase tracking-[0.14em] text-muted">Class</span>
                  <span className="font-display text-6xl font-semibold leading-none text-ink">{level}</span>
                  <span className="flex items-center justify-between text-[0.9375rem] font-semibold text-ink">
                    {classTiles[level].blurb}
                    <ArrowRight aria-hidden="true" className="h-5 w-5 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-title" className="bg-brand-deep py-14 text-on-brand md:py-20">
        <Container width="wide">
          <h2 id="how-title" className="text-3xl font-semibold text-white sm:text-4xl">
            Study the <span className="text-marigold">smart</span> way
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-3xl bg-white/[0.07] p-6 ring-1 ring-inset ring-white/10">
                <span aria-hidden="true" className="absolute right-5 top-4 font-display text-5xl font-semibold text-white/15">{i + 1}</span>
                <s.icon aria-hidden="true" className="h-9 w-9 text-marigold" />
                <h3 className="mt-4 text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-[#CFE3D3]">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Courses */}
      <section aria-labelledby="courses-title" className="py-14 md:py-20">
        <Container width="wide">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="courses-title" className="text-3xl font-semibold sm:text-4xl">Popular courses</h2>
              <p className="mt-2 text-lg text-muted">Notes, lessons and quizzes, organised unit by unit.</p>
            </div>
            <Link href="/courses" className={buttonStyles({ variant: "secondary" })}>
              All courses <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          {courses?.length ? (
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => <li key={c.id}><CourseCard course={c} /></li>)}
            </ul>
          ) : (
            <p className="mt-8 rounded-3xl bg-surface p-10 text-center text-muted">New courses are on the way.</p>
          )}
        </Container>
      </section>

      {/* Teacher */}
      <section aria-labelledby="teacher-title" className="py-14 md:py-20">
        <Container width="wide" className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
          <Image
            src="/teacher.webp"
            alt={`${teacherName}, Breaking Books teacher`}
            width={480}
            height={480}
            sizes="(max-width: 768px) 160px, 192px"
            className="mx-auto h-40 w-40 rounded-full object-cover ring-8 ring-marigold-soft md:h-48 md:w-48"
          />
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand">Meet your teacher</p>
            <h2 id="teacher-title" className="mt-2 text-3xl font-semibold sm:text-4xl">{teacherName}</h2>
            <p className="mt-3 text-lg text-muted">
              {teacherName} teaches CBSE Information Technology and Artificial Intelligence on the Breaking Books YouTube channel, turning each unit into a focused, exam-ready lesson, with notes and quizzes to match here on the website.
            </p>
            <a href={youtubeChannel} target="_blank" rel="noopener noreferrer" className={buttonStyles({ variant: "secondary", className: "mt-6" })}>
              Visit the YouTube channel <ExternalLink aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="pb-16 md:pb-24">
        <Container width="prose">
          <h2 id="faq-title" className="text-3xl font-semibold sm:text-4xl">Questions students ask</h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-surface p-1 shadow-[var(--shadow-card)] open:ring-2 open:ring-brand/20">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 rounded-xl px-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-brand group-open:rotate-180" />
                </summary>
                <p className="px-4 pb-4 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
