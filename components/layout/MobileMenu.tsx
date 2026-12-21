"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { accountNav, isActivePath, primaryNav } from "@/lib/navigation";
import { buttonStyles } from "@/components/ui/button-styles";
import type { AuthState } from "./HeaderAuth";

export function MobileMenu({ auth }: { auth: AuthState | undefined }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState(pathname);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close when the route changes.
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); return; }
      if (e.key !== "Tab" || !panelRef.current) return;
      const els = [btnRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open]);

  const link = (active: boolean) =>
    `flex min-h-14 items-center justify-between rounded-2xl px-4 font-display text-xl no-underline ${active ? "bg-mint text-brand-deep" : "text-ink hover:bg-sand"}`;

  return (
    <div className="lg:hidden">
      <button
        ref={btnRef}
        type="button"
        onClick={() => { setOpenedAt(pathname); setOpen((v) => !v); }}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-[0.9375rem] font-semibold ring-1 ring-inset ring-line-strong"
      >
        {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
        {open ? "Close" : "Menu"}
      </button>
      {open && (
        <div id="mobile-menu" ref={panelRef} className="fixed inset-x-0 bottom-0 top-[4.25rem] z-50 overflow-y-auto bg-cream px-4 pb-10 pt-4">
          <ul className="space-y-1">
            {primaryNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isActivePath(pathname, n.href) ? "page" : undefined} className={link(isActivePath(pathname, n.href))}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-3xl bg-surface p-4 shadow-[var(--shadow-card)]">
            {auth?.user ? (
              <>
                <p className="px-4 pb-2 text-sm font-semibold text-muted">Your account</p>
                <ul className="space-y-1">
                  {accountNav.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} className={link(false)}>
                        {n.label}
                        {n.note && <span className="rounded-full bg-marigold-soft px-2 font-sans text-xs font-semibold text-marigold-ink">{n.note}</span>}
                      </Link>
                    </li>
                  ))}
                  {auth.role === "admin" && <li><Link href="/admin" className={link(false)}>Admin panel</Link></li>}
                </ul>
                <form action={logout} className="mt-3">
                  <button type="submit" className={buttonStyles({ variant: "danger", fullWidth: true })}>
                    <LogOut aria-hidden="true" className="h-4 w-4" /> Log out
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-col gap-3 p-2">
                <p className="text-[0.9375rem] text-muted">Notes, videos and quizzes are free. Join to save your progress and quiz scores.</p>
                <Link href="/signup" className={buttonStyles({ size: "lg", fullWidth: true })}>Join free</Link>
                <Link href="/login" className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true })}>Log in</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
