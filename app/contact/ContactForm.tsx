"use client";

import { useActionState } from "react";
import { submitContactForm } from "./actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";

export default function ContactForm({ initialName }: { initialName: string }) {
  const [state, formAction] = useActionState(submitContactForm, { success: false, error: null });

  return (
    <form action={formAction} className="flex flex-col gap-6 rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-8">
      {state.error && <p role="alert" className="rounded-md border border-red-500/20 p-4 text-sm text-red-500">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-foreground">{state.notice ?? "Message sent."}</p>}
      <Input id="name" name="name" label="Name" defaultValue={initialName} maxLength={120} required />
      <div className="flex w-full flex-col gap-1.5">
        <label htmlFor="message" className="text-sm font-medium text-foreground">Message</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={5000}
          required
          className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none"
        />
      </div>
      <SubmitButton pendingText="Sending...">Send Message</SubmitButton>
    </form>
  );
}
