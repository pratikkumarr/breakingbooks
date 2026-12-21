"use client";

import { useEffect, useState } from "react";
import type { TocEntry } from "@/lib/notes";

/** Contents list that highlights the section being read. */
export function NotesToc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState<string | null>(entries[0]?.id ?? null);

  useEffect(() => {
    const els = entries.map((e) => document.getElementById(e.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (items) => {
        const visible = items.filter((i) => i.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [entries]);

  return (
    <nav aria-label="Notes contents">
      <ol className="space-y-0.5 text-[0.9375rem]">
        {entries.map((e) => (
          <li key={e.id}>
            <a
              href={`#${e.id}`}
              aria-current={active === e.id ? "location" : undefined}
              className={`block rounded-lg py-1.5 no-underline ${e.level === 1 ? "mt-2 px-2 font-bold" : "pl-5 pr-2"} ${
                active === e.id ? "bg-mint text-brand-deep" : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              {e.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
