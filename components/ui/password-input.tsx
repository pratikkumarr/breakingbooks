"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { fieldStyles, labelStyles } from "./button-styles";

export interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  rightLabel?: React.ReactNode;
  hint?: string;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(({ className = "", label, rightLabel, hint, id, ...props }, ref) => {
  const [show, setShow] = React.useState(false);
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className={labelStyles}>
          {label}
          {props.required && <span className="sr-only"> (required)</span>}
        </label>
        {rightLabel}
      </div>
      <div className="relative">
        <input id={id} ref={ref} type={show ? "text" : "password"} aria-describedby={hintId} className={`${fieldStyles} pr-14 ${className}`} {...props} />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          aria-controls={id}
          className="absolute inset-y-0 right-1 my-auto flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
        >
          {show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {hint && <p id={hintId} className="text-sm text-muted">{hint}</p>}
    </div>
  );
});
PasswordInput.displayName = "PasswordInput";
