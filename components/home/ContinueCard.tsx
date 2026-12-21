"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { readRecent, type RecentLesson } from "@/lib/recent";

let cache: { raw: string; list: RecentLesson[] } = { raw: "", list: [] };
function snapshot() {
  const list = readRecent();
  const raw = JSON.stringify(list);
  if (raw !== cache.raw) cache = { raw, list };
  return cache.list;
}
const empty: RecentLesson[] = [];
const subscribe = (cb: () => void) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); };

/** Shows the last lesson this browser opened. Renders nothing for first-time visitors. */
export function ContinueCard() {
  const recent = useSyncExternalStore(subscribe, snapshot, () => empty);
  const last = recent[0];
  if (!last) return null;
  return (
    <Link
      href={last.href}
      className="animate-rise group flex items-center gap-4 rounded-2xl bg-brand-deep p-4 text-on-brand no-underline shadow-[var(--shadow-lift)] hover:bg-brand sm:p-5"
    >
      <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marigold text-ink">
        <History className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-marigold">Continue where you left off</span>
        <span className="block truncate font-display text-lg font-semibold">{last.title}</span>
        <span className="block truncate text-sm text-[#CFE3D3]">{last.course}</span>
      </span>
      <ArrowRight aria-hidden="true" className="h-6 w-6 shrink-0 group-hover:translate-x-1" />
    </Link>
  );
}
