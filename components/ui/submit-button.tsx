"use client";

import { useFormStatus } from "react-dom";
import React from "react";
import { Loader2 } from "lucide-react";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./button-styles";

interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pendingText?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function SubmitButton({ children, pendingText = "Please wait...", variant = "primary", size = "md", fullWidth = false, className, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" aria-busy={pending || undefined} {...props} disabled={pending || props.disabled} className={buttonStyles({ variant, size, fullWidth, className })}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
