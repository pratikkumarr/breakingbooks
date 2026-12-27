import Link from "next/link";
import { Activity, BookOpen, CheckCircle, FileText, Sparkles, Users } from "lucide-react";
import { createAdminClient } from "@/utils/supabase/admin";
import { Notice } from "@/components/ui/Notice";

type Titled = { title?: string | null } | { title?: string | null }[] | null;
type Recent = { id: string; user_id: string; enrolled_at: string; courses: Titled };
const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? v[0] ?? null : v);

export default async function AdminOverview() {
  const admin = await createAdminClient();
  const [courses, published, users, enrollments, notes, questions, attempts] = await Promise.all([
    admin.from("courses").select("*", { count: "exact", head: true }),
    admin.from("courses").select("*", { count: "exact", head: true }).eq("published", true),
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("enrollments").select("*", { count: "exact", head: true }),
    admin.from("lesson_notes").select("*", { count: "exact", head: true }),
    admin.from("quiz_questions").select("*", { count: "exact", head: true }),
    admin.from("quiz_attempts").select("*", { count: "exact", head: true }),
  ]);
  const migrationMissing = Boolean(notes.error || questions.error);
  const { data: recentData, error: recentError } = await admin.from("enrollments").select("id, user_id, enrolled_at, courses(title)").order("enrolled_at", { ascending: false }).limit(6);
  if (recentError) console.error("Recent enrolments error:", recentError);
  const recent = (recentData ?? []) as unknown as Recent[];
  // enrollments has no foreign key to profiles, so names cannot be joined in the query above.
  const { data: people, error: peopleError } = recent.length
    ? await admin.from("profiles").select("id, full_name").in("id", [...new Set(recent.map((r) => r.user_id))])
    : { data: [], error: null };
  if (peopleError) console.error("Enrolment names error:", peopleError);
  const names = new Map((people ?? []).map((p) => [p.id, p.full_name]));

  const stats = [
    { label: "Courses", value: courses.count ?? 0, Icon: BookOpen },
    { label: "Published", value: published.count ?? 0, Icon: CheckCircle },
    { label: "Students", value: users.count ?? 0, Icon: Users },
    { label: "Enrolments", value: enrollments.count ?? 0, Icon: Activity },
    { label: "Units with notes", value: migrationMissing ? "—" : notes.count ?? 0, Icon: FileText },
    { label: "Quiz questions", value: migrationMissing ? "—" : questions.count ?? 0, Icon: Sparkles },
    { label: "Quizzes taken", value: attempts.error ? "—" : attempts.count ?? 0, Icon: Sparkles },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <h1 className="text-4xl font-semibold">Overview</h1>
      {migrationMissing && (
        <Notice tone="warm">
          Notes and quizzes are not set up in the database yet. Run <code>supabase/migrations/20261221_study_content.sql</code> in the Supabase SQL editor (see PROJECT.md).
        </Notice>
      )}
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)]">
            <dt className="flex items-center gap-2 text-sm font-semibold text-muted"><Icon aria-hidden="true" size={16} className="text-brand" />{label}</dt>
            <dd className="mt-2 font-display text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="recent-title" className="overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 id="recent-title" className="text-xl font-semibold">Recent enrolments</h2>
          <Link href="/admin/users" className="text-sm font-semibold text-brand hover:underline">Manage users</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead><tr className="bg-sand"><th scope="col" className="p-4 text-sm font-semibold text-muted">Student</th><th scope="col" className="p-4 text-sm font-semibold text-muted">Course</th><th scope="col" className="p-4 text-right text-sm font-semibold text-muted">Date</th></tr></thead>
            <tbody>
              {recent.length ? recent.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="p-4 font-semibold">{names.get(r.user_id) || "Unknown"}</td>
                  <td className="p-4 text-muted">{one(r.courses)?.title || "Unknown"}</td>
                  <td className="whitespace-nowrap p-4 text-right text-sm text-muted">{new Date(r.enrolled_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                </tr>
              )) : <tr><td colSpan={3} className="p-8 text-center text-muted">{recentError ? "Could not load enrolments. Try refreshing the page." : "No enrolments yet."}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
