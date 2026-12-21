import type { ReactNode } from "react";

const tones = {
  plain: "bg-sand text-ink",
  brand: "bg-mint text-brand-deep",
  warm: "bg-marigold-soft text-marigold-ink",
  outline: "bg-surface text-muted ring-1 ring-inset ring-line",
  coral: "bg-coral-soft text-coral",
} as const;

export function Badge({ children, tone = "plain", className = "" }: { children: ReactNode; tone?: keyof typeof tones; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
