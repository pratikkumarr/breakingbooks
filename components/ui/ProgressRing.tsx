/** Circular progress used for course completion and quiz scores. */
export function ProgressRing({ value, size = 72, stroke = 8, label, children }: { value: number; size?: number; stroke?: number; label: string; children?: React.ReactNode }) {
  const percent = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sand)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={percent >= 100 ? "var(--marigold)" : "var(--brand)"}
          strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (percent / 100) * c}
          style={{ transition: "stroke-dashoffset 600ms ease-out" }}
        />
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-center font-semibold tabular-nums">
        {children ?? `${Math.round(percent)}%`}
      </span>
    </div>
  );
}
