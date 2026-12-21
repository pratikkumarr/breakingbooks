"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { buttonStyles } from "@/components/ui/button-styles";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";

export type AuthState = { user: User | null; role: string | null; name: string | null };

export function HeaderAuth() {
  const [auth, setAuth] = useState<AuthState | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!mounted) return;
      if (!user) return setAuth({ user: null, role: null, name: null });
      const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).single();
      if (mounted) setAuth({ user, role: profile?.role ?? null, name: profile?.full_name ?? null });
    })();
    return () => { mounted = false; };
  }, []);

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
