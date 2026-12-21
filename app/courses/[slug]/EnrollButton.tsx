"use client";

import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Toast } from "@/components/ui/toast";
import { buttonStyles } from "@/components/ui/button-styles";

export function EnrollButton({ isEnrolled }: { isEnrolled: boolean }) {
  const { pending } = useFormStatus();
  const [toast, setToast] = useState(false);
  const prev = useRef(isEnrolled);
  useEffect(() => {
    if (!prev.current && isEnrolled) {
      setToast(true);
      const t = setTimeout(() => setToast(false), 5100);
      return () => clearTimeout(t);
    }
    prev.current = isEnrolled;
  }, [isEnrolled]);

  if (isEnrolled) {
    return (
      <>
        {toast && <Toast message="You're enrolled! Your progress will be saved." />}
        <p className="inline-flex min-h-12 items-center gap-2 rounded-full bg-success-soft px-5 font-semibold text-success">
          <Check aria-hidden="true" className="h-5 w-5" /> Enrolled
        </p>
      </>
    );
  }
  return (
    <button type="submit" disabled={pending} aria-busy={pending || undefined} className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}>
      {pending ? <><Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Enrolling...</> : "Enrol free"}
    </button>
  );
}
