import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signInWithGoogle, signup } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/server";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Notice } from "@/components/ui/Notice";
import { AuthShell, GoogleIcon, OrDivider } from "@/components/AuthShell";
import { fieldStyles, labelStyles } from "@/components/ui/button-styles";

export const metadata: Metadata = { title: "Join free" };

export default async function SignupPage(props: { searchParams: Promise<{ message?: string; error?: string; success?: string }> }) {
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <AuthShell
      title="Join for free"
      lead="Save your progress, keep your quiz scores and pick up where you left off."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-brand underline underline-offset-4">Log in</Link></>}
    >
      {sp.message && <Notice tone="error">{sp.message}</Notice>}
      {sp.error === "already_registered" && <Notice tone="error">This email is already registered. <Link href="/login">Log in instead</Link>.</Notice>}
      {sp.success === "verification_sent" && (
        <Notice tone="success"><strong>Check your email!</strong> We sent you a link to confirm your account. Open it to finish signing up (check spam too).</Notice>
      )}
      <form action={signInWithGoogle}>
        <SubmitButton variant="secondary" size="lg" fullWidth pendingText="Opening Google..."><GoogleIcon /> Continue with Google</SubmitButton>
      </form>
      <OrDivider />
      <form action={signup} className="flex flex-col gap-5">
        <Input id="fullName" name="fullName" label="Full name" autoComplete="name" required />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="classLevel" className={labelStyles}>Class<span className="sr-only"> (required)</span></label>
          <select id="classLevel" name="classLevel" required defaultValue="" className={fieldStyles}>
            <option value="" disabled>Select your class</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
            <option value="other">Other (teacher, parent…)</option>
          </select>
        </div>
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" inputMode="email" placeholder="you@example.com" required />
        <PasswordInput id="password" name="password" label="Password" autoComplete="new-password" hint="At least 6 characters." required minLength={6} />
        <p className="text-sm text-muted">
          Under 18? Ask a parent or guardian first. By joining you agree to our <Link href="/terms" className="font-semibold text-brand underline">Terms</Link> and <Link href="/privacy" className="font-semibold text-brand underline">Privacy Policy</Link>.
        </p>
        <SubmitButton size="lg" fullWidth pendingText="Creating account...">Create my account</SubmitButton>
      </form>
    </AuthShell>
  );
}
