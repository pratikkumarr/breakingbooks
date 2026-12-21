import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/auth/actions";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="border-b border-line bg-surface md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex h-full flex-col gap-4 p-4 md:sticky md:top-[4.25rem] md:h-auto md:p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">Admin panel</p>
          <AdminNav />
          <form action={logout} className="md:border-t md:border-line md:pt-4">
            <button type="submit" className="inline-flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-[0.9375rem] font-semibold text-coral hover:bg-coral-soft">
              <LogOut aria-hidden="true" size={18} /> Log out
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1 bg-cream px-4 py-8 sm:px-6 lg:px-10">{children}</div>
    </div>
  );
}
