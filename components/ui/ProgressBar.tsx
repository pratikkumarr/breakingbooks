export function ProgressBar({ value, label, showValue = true, tone = "brand" }: { value: number; label: string; showValue?: boolean; tone?: "brand" | "warm" }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {showValue && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm text-muted">
          <span>{label}</span>
          <span className="font-semibold tabular-nums text-ink">{percent}%</span>
        </div>
      )}
      <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2.5 w-full overflow-hidden rounded-full bg-sand">
        <div className={`h-full rounded-full ${tone === "warm" ? "bg-marigold" : "bg-brand"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
