import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { CourseForm } from "@/components/admin/CourseForm";
import { UnitList } from "@/components/admin/UnitList";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { buttonStyles } from "@/components/ui/button-styles";
import { getStudyCounts } from "@/lib/study-data";
import { getYouTubeVideo } from "@/lib/youtube";
import { parseResources } from "@/lib/lesson-resources";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: course } = await supabase.from("courses").select("*").eq("id", id).maybeSingle();
  if (!course) notFound();
  const { data: lessons } = await supabase.from("lessons").select("id, title, order_index, youtube_url, pdf_url").eq("course_id", id).order("order_index");
  const list = lessons ?? [];
  const { notes, quizCounts } = await getStudyCounts(list.map((l) => l.id).join(","));
  const units = list.map((l) => ({
    id: l.id, title: l.title, order_index: l.order_index,
    hasVideo: Boolean(getYouTubeVideo(l.youtube_url)), hasNotes: notes.has(l.id),
    quizCount: quizCounts.get(l.id) ?? 0, pdfCount: parseResources(l.pdf_url).length,
  }));
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 pb-12">
      <Breadcrumb items={[{ label: "Courses", href: "/admin/courses" }, { label: course.title }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">{course.title}</h1>
        {course.published && <Link href={`/courses/${course.slug}`} className={buttonStyles({ variant: "secondary", size: "sm" })}>View on site <ExternalLink size={16} aria-hidden="true" /></Link>}
      </div>
      <CourseForm initialData={course} />
      <UnitList key={units.map((u) => u.id).join()} courseId={course.id} units={units} />
    </div>
  );
}
