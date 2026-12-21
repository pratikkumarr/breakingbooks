import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { subjectName } from "@/lib/subjects";

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  thumbnail_url?: string | null;
  subject?: string | null;
  class_level?: string | number | null;
};

export function CourseCard({ course, headingLevel = "h3" }: { course: CourseSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-brand">
      <div className="relative aspect-video w-full bg-sand">
        {course.thumbnail_url ? (
          <Image src={course.thumbnail_url} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
        ) : (
          <div aria-hidden="true" className="flex h-full items-center justify-center bg-mint p-6 text-center font-display text-xl text-brand-deep">
            {subjectName(course.subject) || "Breaking Books"}
          </div>
        )}
        {course.class_level && (
          <span className="absolute left-3 top-3 rounded-full bg-marigold px-3 py-1 text-sm font-bold text-ink shadow">Class {course.class_level}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {course.subject && <Badge tone="brand" className="self-start">{subjectName(course.subject)}</Badge>}
        <Heading className="mt-3 text-xl font-semibold leading-snug">
          <Link href={`/courses/${course.slug}`} className="text-ink no-underline after:absolute after:inset-0 focus-visible:outline-none group-hover:text-brand">
            {course.title}
          </Link>
        </Heading>
        {course.description && <p className="mt-2 line-clamp-2 flex-1 text-[0.9375rem] text-muted">{course.description}</p>}
        <p aria-hidden="true" className="mt-4 inline-flex items-center gap-1.5 font-semibold text-brand">
          Start studying <ArrowRight className="h-4 w-4 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />
        </p>
      </div>
    </article>
  );
}
