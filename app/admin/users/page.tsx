import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { RoleSelect } from "@/components/admin/RoleSelect";
import { fieldStyles } from "@/components/ui/button-styles";

export default async function AdminUsersPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const admin = await createAdminClient();
  let query = admin.from("profiles").select("id, full_name, class_level, role, created_at").order("created_at", { ascending: false });
  if (q) query = query.ilike("full_name", `%${q}%`);
  const { data: users } = await query;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-4xl font-semibold">Users <span className="text-2xl text-muted">({users?.length ?? 0})</span></h1>
        <form role="search" className="relative w-full sm:w-72">
          <label htmlFor="user-search" className="sr-only">Search users by name</label>
          <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input id="user-search" type="search" name="q" defaultValue={q} placeholder="Search by name" className={`${fieldStyles} rounded-full pl-11`} />
        </form>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-surface shadow-[var(--shadow-card)]">
        <table className="w-full min-w-[620px] text-left">
          <thead><tr className="bg-sand">
            <th scope="col" className="p-4 text-sm font-semibold text-muted">Name</th>
            <th scope="col" className="p-4 text-sm font-semibold text-muted">Class</th>
            <th scope="col" className="p-4 text-sm font-semibold text-muted">Role</th>
            <th scope="col" className="p-4 text-right text-sm font-semibold text-muted">Joined</th>
          </tr></thead>
          <tbody>
            {users?.length ? users.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="p-4 font-semibold">{p.full_name || "Unknown"}{p.id === user.id && <span className="ml-2 text-xs text-muted">(you)</span>}</td>
                <td className="p-4 text-muted">{p.class_level ? (p.class_level === "other" ? "Other" : `Class ${p.class_level}`) : "—"}</td>
                <td className="p-4"><RoleSelect userId={p.id} currentRole={p.role || "student"} disabled={p.id === user.id} name={p.full_name || "this user"} /></td>
                <td className="whitespace-nowrap p-4 text-right text-sm text-muted">{new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
              </tr>
            )) : <tr><td colSpan={4} className="p-8 text-center text-muted">{q ? "No users match your search." : "No users yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
