"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Toast } from "@/components/ui/toast";

const messages: Record<string, string> = {
  login: "You're logged in. Happy studying!",
  verified: "Email verified! You're now logged in.",
};

/** Shows a toast for ?login=success or ?verified=true, then cleans the URL. */
export function ToastFromQuery() {
  const params = useSearchParams();
  const pathname = usePathname();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const key = params.get("login") === "success" ? "login" : params.get("verified") === "true" ? "verified" : null;
    if (!key) return;
    setMessage(messages[key]);
    const next = new URLSearchParams(params.toString());
    next.delete("login");
    next.delete("verified");
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }, [params, pathname]);

  return message ? <Toast message={message} /> : null;
}
