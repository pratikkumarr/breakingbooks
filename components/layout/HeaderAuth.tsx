"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { buttonStyles } from "@/components/ui/button-styles";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";

export type AuthState = { user: User | null; role: string | null; name: string | null };

export function HeaderAuth() {
  const [auth, setAuth] = useState<AuthState | undefined>(undefined);

  // Email login, logout and the auth callback run on the server and then move to a new
  // page without a full reload, so check the session again whenever the page changes.
  // onAuthStateChange covers changes made in the browser (token refresh, other tabs).
  // (Login and logout always land on a different path, so the path alone is enough.)
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) return setAuth({ user: null, role: null, name: null });
      const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).single();
      if (active) setAuth({ user, role: profile?.role ?? null, name: profile?.full_name ?? null });
    };
    load();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") load();
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 lg:flex">
        {auth === undefined ? (
          <div aria-hidden="true" className="h-11 w-[190px]" />
        ) : auth.user ? (
          <AccountMenu auth={auth} />
        ) : (
          <>
            <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm" })}>Log in</Link>
            <Link href="/signup" className={buttonStyles({ size: "sm" })}>Join free</Link>
          </>
        )}
      </div>
      <MobileMenu auth={auth} />
    </div>
  );
}
