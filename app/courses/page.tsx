import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { Container } from "@/components/ui/Container";
import { CourseCard } from "@/components/CourseCard";
import { buttonStyles, fieldStyles } from "@/components/ui/button-styles";
import { CLASS_LEVELS, subjectName } from "@/lib/subjects";
import { books } from "@/lib/books";
import { BookSpotlight } from "@/components/BookSpotlight";

export const metadata: Metadata = {
  title: "Courses",
  description: "Free CBSE Information Technology and Artificial Intelligence courses for Classes 9 to 12, with notes, video lessons and quizzes.",
  alternates: { canonical: "/courses" },
};

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

function hrefWith(cur: { classLevel?: string; subject?: string; q?: string }, change: Partial<typeof cur>) {
  const next = { ...cur, ...change };
  const p = new URLSearchParams();
  if (next.classLevel && next.classLevel !== "all") p.set("class", next.classLevel);
  if (next.subject && next.subject !== "all") p.set("subject", next.subject);
  if (next.q) p.set("q", next.q);
  const qs = p.toString();
  return qs ? `/courses?${qs}` : "/courses";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-11 items-center rounded-full px-5 text-[0.9375rem] font-semibold no-underline ${
        active ? "bg-brand text-on-brand shadow-[0_2px_0_var(--brand-deep)]" : "bg-surface text-ink ring-1 ring-inset ring-line-strong hover:ring-brand"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function CoursesPage({ searchParams }: Props) {
  const params = await searchParams;
  const classLevel = typeof params.class === "string" ? params.class : undefined;
  const subject = typeof params.subject === "string" ? params.subject : undefined;
  const q = typeof params.q === "string" ? params.q.slice(0, 80) : undefined;

  const supabase = await createClient();
  const { data: subjectData } = await supabase.from("courses").select("subject").eq("published", true);
  const subjects = Array.from(new Set(subjectData?.map((d) => d.subject).filter(Boolean) ?? [])) as string[];

  let query = supabase.from("courses").select("id, slug, title, description, thumbnail_url, subject, class_level").eq("published", true);
  if (classLevel && classLevel !== "all") query = query.eq("class_level", classLevel);
  if (subject && subject !== "all") query = query.eq("subject", subject);
  if (q) query = query.ilike("title", `%${q}%`);
  const { data: courses, error } = await query.order("class_level").order("created_at", { ascending: false });
  if (error) console.error("Error fetching courses:", error.code);

  const cur = { classLevel, subject, q };
  const count = courses?.length ?? 0;
  const filtered = Boolean((classLevel && classLevel !== "all") || (subject && subject !== "all") || q);

  return (
    <div className="w-full">
      <section className="bg-mint">
        <Container width="wide" className="py-10 md:py-14">
          <h1 className="text-4xl font-semibold sm:text-5xl">Find your course</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">Every course has video lessons, chapter notes and practice quizzes. Free for everyone.</p>
          <form action="/courses" method="get" role="search" className="mt-7 flex max-w-xl gap-2">
            <label htmlFor="course-search" className="sr-only">Search courses</label>
            <div className="relative flex-1">
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input id="course-search" type="search" name="q" defaultValue={q ?? ""} placeholder="Search, e.g. IT 402" className={`${fieldStyles} rounded-full pl-12`} />
            </div>
            {classLevel && classLevel !== "all" && <input type="hidden" name="class" value={classLevel} />}
            {subject && subject !== "all" && <input type="hidden" name="subject" value={subject} />}
            <button type="submit" className={buttonStyles()}>Search</button>
          </form>
        </Container>
      </section>

      <Container width="wide" className="py-8 md:py-12">
        <div className="space-y-4">
          <div>
            <h2 id="f-class" className="mb-2 font-sans text-sm font-bold uppercase tracking-[0.12em] text-muted">Class</h2>
            <ul aria-labelledby="f-class" className="flex flex-wrap gap-2">
              <li><Chip href={hrefWith(cur, { classLevel: "all" })} active={!classLevel || classLevel === "all"}>All</Chip></li>
              {CLASS_LEVELS.map((l) => <li key={l}><Chip href={hrefWith(cur, { classLevel: l })} active={classLevel === l}>Class {l}</Chip></li>)}
            </ul>
          </div>
          {subjects.length > 1 && (
            <div>
              <h2 id="f-subject" className="mb-2 font-sans text-sm font-bold uppercase tracking-[0.12em] text-muted">Subject</h2>
              <ul aria-labelledby="f-subject" className="flex flex-wrap gap-2">
                <li><Chip href={hrefWith(cur, { subject: "all" })} active={!subject || subject === "all"}>All subjects</Chip></li>
                {subjects.map((s) => <li key={s}><Chip href={hrefWith(cur, { subject: s })} active={subject === s}>{subjectName(s)}</Chip></li>)}
              </ul>
            </div>
          )}
        </div>

        {books[0] && (
          <div className="mt-8">
            <BookSpotlight book={books[0]} size="compact" />
          </div>
        )}

        <p role="status" className="mt-8 text-[0.9375rem] text-muted">
          {count === 1 ? "1 course" : `${count} courses`}
          {q && <> for &ldquo;<span className="font-semibold text-ink">{q}</span>&rdquo;</>}
          {filtered && <> · <Link href="/courses" className="font-semibold text-brand underline underline-offset-4">Clear filters</Link></>}
        </p>

        {count > 0 ? (
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses!.map((c) => <li key={c.id}><CourseCard course={c} headingLevel="h2" /></li>)}
          </ul>
        ) : (
          <div className="mt-5 rounded-3xl bg-surface px-6 py-14 text-center shadow-[var(--shadow-card)]">
            <h2 className="text-2xl font-semibold">No courses match yet</h2>
            <p className="mt-2 text-muted">Try another class or subject.</p>
            <Link href="/courses" className={buttonStyles({ variant: "secondary", className: "mt-6" })}>Show all courses</Link>
          </div>
        )}
      </Container>
    </div>
  );
}
