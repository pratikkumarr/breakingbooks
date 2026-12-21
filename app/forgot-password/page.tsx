import Link from "next/link";
import type { Metadata } from "next";
import { resetPassword } from "@/app/auth/actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Reset password" };

export default async function ForgotPasswordPage(props: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const sp = await props.searchParams;
  const failed = sp.message?.toLowerCase().includes("could not");
  return (
    <AuthShell
      title="Forgot your password?"
      lead="No problem. Enter your email and we'll send you a reset link."
      footer={<>Remembered it? <Link href="/login" className="font-semibold text-brand underline underline-offset-4">Back to log in</Link></>}
    >
      {sp.message && <Notice tone={failed ? "error" : "success"}>{sp.message}</Notice>}
      {sp.error === "user_not_registered" && <Notice tone="error">We couldn&apos;t find an account with that email. <Link href="/signup">Join free instead</Link>.</Notice>}
      <form className="flex flex-col gap-5">
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" inputMode="email" placeholder="you@example.com" required />
        <SubmitButton formAction={resetPassword} size="lg" fullWidth pendingText="Sending...">Send reset link</SubmitButton>
      </form>
    </AuthShell>
  );
}
