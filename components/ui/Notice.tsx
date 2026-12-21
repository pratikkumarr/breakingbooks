import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type Tone = "info" | "success" | "error" | "warm";
const tones: Record<Tone, string> = {
  info: "bg-mint text-brand-deep",
  success: "bg-success-soft text-success",
  error: "bg-coral-soft text-coral",
  warm: "bg-marigold-soft text-marigold-ink",
};

export function Notice({ tone = "info", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  const Icon = tone === "error" ? AlertCircle : tone === "success" ? CheckCircle2 : Info;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded-xl px-4 py-3 text-[0.9375rem] leading-relaxed ${tones[tone]} ${className}`}>
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2">{children}</div>
    </div>
  );
}
