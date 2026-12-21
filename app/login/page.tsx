import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login, signInWithGoogle } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/server";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Notice } from "@/components/ui/Notice";
import { AuthShell, GoogleIcon, OrDivider } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage(props: { searchParams: Promise<{ message?: string; next?: string }> }) {
  const { message, next: nextParam } = await props.searchParams;
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/\\") ? nextParam : null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(next ?? "/dashboard");

  const badLogin = Boolean(message?.includes("authenticate"));
  const isError = badLogin || Boolean(message?.toLowerCase().includes("error"));

  return (
    <AuthShell
      title="Welcome back"
      lead="Log in to pick up where you left off."
      footer={<>New here? <Link href="/signup" className="font-semibold text-brand underline underline-offset-4">Create a free account</Link></>}
    >
      {message && <Notice tone={isError ? "error" : "success"}>{badLogin ? "That email and password don't match an account. Check them and try again." : message}</Notice>}
      <form action={signInWithGoogle}>
        <SubmitButton variant="secondary" size="lg" fullWidth pendingText="Opening Google..."><GoogleIcon /> Continue with Google</SubmitButton>
      </form>
      <OrDivider />
      <form action={login} className="flex flex-col gap-5">
        {next && <input type="hidden" name="next" value={next} />}
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" inputMode="email" placeholder="you@example.com" required />
        <PasswordInput
          id="password" name="password" label="Password" autoComplete="current-password" required
          rightLabel={<Link href="/forgot-password" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Forgot password?</Link>}
        />
        <SubmitButton size="lg" fullWidth pendingText="Logging in...">Log in</SubmitButton>
      </form>
    </AuthShell>
  );
}
