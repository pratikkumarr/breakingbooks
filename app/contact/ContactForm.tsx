"use client";

import { useActionState } from "react";
import { submitContactForm } from "./actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/Notice";
import { fieldStyles, labelStyles } from "@/components/ui/button-styles";

export default function ContactForm({ initialName }: { initialName: string }) {
  const [state, formAction] = useActionState(submitContactForm, { success: false, error: null });
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone={state.notice ? "warm" : "success"}>{state.notice ?? "Thank you! Your message has been sent."}</Notice>}
      <Input id="name" name="name" label="Your name" defaultValue={initialName} maxLength={120} required autoComplete="name" />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className={labelStyles}>Message<span className="sr-only"> (required)</span></label>
        <textarea id="message" name="message" rows={6} maxLength={5000} required aria-describedby="message-hint" className={`${fieldStyles} resize-y`} />
        <p id="message-hint" className="text-sm text-muted">Up to 5,000 characters. We&apos;ll reply to your account email.</p>
      </div>
      <SubmitButton pendingText="Sending..." className="self-start">Send message</SubmitButton>
    </form>
  );
}
