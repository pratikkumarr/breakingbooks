"use client";

import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Toast } from "@/components/ui/toast";
import { buttonStyles } from "@/components/ui/button-styles";

export function MarkCompleteButton({ isCompleted }: { isCompleted: boolean }) {
  const { pending } = useFormStatus();
  const [toast, setToast] = useState(false);
  const prev = useRef(isCompleted);
  useEffect(() => {
    if (!prev.current && isCompleted) {
      setToast(true);
      const t = setTimeout(() => setToast(false), 5100);
      return () => clearTimeout(t);
    }
    prev.current = isCompleted;
  }, [isCompleted]);
  return (
    <>
      {toast && <Toast message="Unit complete. Brilliant work!" />}
      <button type="submit" disabled={pending} aria-pressed={isCompleted} aria-busy={pending || undefined}
        className={buttonStyles({ variant: isCompleted ? "secondary" : "primary", size: "lg", className: "w-full whitespace-nowrap sm:w-auto" })}>
        {pending ? <><Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />Saving...</>
          : isCompleted ? <><CheckCircle2 aria-hidden="true" className="h-5 w-5 text-brand" />Completed · Undo</>
          : <><Circle aria-hidden="true" className="h-5 w-5" />Mark as complete</>}
      </button>
    </>
  );
}
