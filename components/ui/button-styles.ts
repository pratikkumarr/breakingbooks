export type ButtonVariant = "primary" | "secondary" | "ghost" | "warm" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold no-underline select-none " +
  "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 active:translate-y-px";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-deep shadow-[0_2px_0_var(--brand-deep)]",
  secondary: "bg-surface text-ink ring-1 ring-inset ring-line-strong hover:ring-brand hover:text-brand",
  ghost: "bg-transparent text-brand hover:bg-mint",
  warm: "bg-marigold text-ink hover:brightness-95 shadow-[0_2px_0_#C98F1C]",
  danger: "bg-surface text-coral ring-1 ring-inset ring-coral/40 hover:bg-coral-soft",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 text-[0.9375rem]",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-[1.0625rem]",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean; className?: string } = {}) {
  return [base, variants[variant], sizes[size], fullWidth ? "w-full" : "", className].filter(Boolean).join(" ");
}

export const fieldStyles =
  "block w-full min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-base text-ink " +
  "placeholder:text-muted/80 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 " +
  "disabled:cursor-not-allowed disabled:bg-sand disabled:text-muted aria-[invalid=true]:border-coral";

export const labelStyles = "block text-[0.9375rem] font-semibold text-ink";

export const cardStyles = "rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]";
