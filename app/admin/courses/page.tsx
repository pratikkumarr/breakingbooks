import Link from "next/link";
import { Edit, ExternalLink, Plus } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { DeleteCourseButton } from "@/components/admin/DeleteCourseButton";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/button-styles";

export default async function AdminCoursesPage() {
  const supabase = await createClient();
  const { data: courses } = await supabase.from("courses").select("id, title, slug, class_level, subject, published, featured").order("created_at", { ascending: false });
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Courses</h1>
        <Link href="/admin/courses/new" className={buttonStyles({ size: "sm" })}><Plus aria-hidden="true" size={18} /> New course</Link>
      </div>
      <ul className="space-y-3">
        {courses?.length ? courses.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)]">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/courses/${c.id}`} className="font-semibold text-ink hover:text-brand">{c.title}</Link>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Badge tone={c.published ? "brand" : "warm"}>{c.published ? "Published" : "Draft"}</Badge>
                {c.featured && <Badge tone="outline">Featured</Badge>}
                {c.class_level && <Badge tone="outline">Class {c.class_level}</Badge>}
                {c.subject && <Badge tone="outline">{c.subject}</Badge>}
                <span className="text-sm text-muted">/{c.slug}</span>
              </div>
            </div>
            <Link href={`/admin/courses/${c.id}`} className={buttonStyles({ variant: "secondary", size: "sm" })}><Edit aria-hidden="true" size={16} /> Edit<span className="sr-only"> {c.title}</span></Link>
            {c.published && (
              <Link href={`/courses/${c.slug}`} className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-sand hover:text-ink" aria-label={`View ${c.title} on the site`} title="View on site">
                <ExternalLink size={18} aria-hidden="true" />
              </Link>
            )}
            <DeleteCourseButton id={c.id} title={c.title} />
          </li>
        )) : <li className="rounded-2xl bg-surface p-10 text-center text-muted">No courses yet.</li>}
      </ul>
    </div>
  );
}
