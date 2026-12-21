"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { accountNav } from "@/lib/navigation";
import type { AuthState } from "./HeaderAuth";

export function AccountMenu({ auth }: { auth: AuthState }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const firstName = auth.name?.trim().split(/\s+/)[0];
  const initial = (firstName?.[0] ?? auth.user?.email?.[0] ?? "?").toUpperCase();
  const close = () => setOpen(false);
  const item = "flex min-h-11 items-center justify-between rounded-xl px-3 text-[0.9375rem] text-ink no-underline hover:bg-sand";

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 text-[0.9375rem] font-semibold ring-1 ring-inset ring-line-strong hover:ring-brand"
      >
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-on-brand">{initial}</span>
        {firstName ? `Hi, ${firstName}` : "My account"}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={panelId} className="animate-rise absolute right-0 top-[calc(100%+10px)] w-64 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-lift)]">
          <ul>
            {accountNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={close} className={item}>
                  {n.label}
                  {n.note && <span className="rounded-full bg-marigold-soft px-2 text-xs font-semibold text-marigold-ink">{n.note}</span>}
                </Link>
              </li>
            ))}
            {auth.role === "admin" && (
              <li><Link href="/admin" onClick={close} className={item}>Admin panel</Link></li>
            )}
          </ul>
          <form action={logout} className="mt-1 border-t border-line pt-1">
            <button type="submit" className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-[0.9375rem] font-semibold text-coral hover:bg-coral-soft">
              <LogOut aria-hidden="true" className="h-4 w-4" /> Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
