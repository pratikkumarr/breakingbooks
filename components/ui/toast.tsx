"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

export function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  return (
    <div role="status" aria-live="polite" className="animate-rise fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-brand-deep px-4 py-3 text-on-brand shadow-[var(--shadow-lift)] sm:bottom-6">
      <CheckCircle2 className="h-5 w-5 shrink-0 text-marigold" aria-hidden="true" />
      <p className="flex-1 text-[0.9375rem] font-semibold">{message}</p>
      <button type="button" onClick={() => setVisible(false)} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Dismiss message">
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
