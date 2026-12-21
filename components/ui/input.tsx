import * as React from "react";
import { fieldStyles, labelStyles } from "./button-styles";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className = "", label, hint, error, id, ...props }, ref) => {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={id} className={labelStyles}>
        {label}
        {props.required && <span className="sr-only"> (required)</span>}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={`${fieldStyles} ${className}`}
        {...props}
      />
      {hint && <p id={hintId} className="text-sm text-muted">{hint}</p>}
      {error && <p id={errorId} className="text-sm font-semibold text-coral">{error}</p>}
    </div>
  );
});
Input.displayName = "Input";
