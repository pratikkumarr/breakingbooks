import type { Metadata } from "next";
import { updatePassword } from "@/app/auth/actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { PasswordInput } from "@/components/ui/password-input";
import { Notice } from "@/components/ui/Notice";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Set a new password" };

export default async function UpdatePasswordPage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  return (
    <AuthShell title="Set a new password" lead="Choose a new password for your account.">
      {error && <Notice tone="error">{error}</Notice>}
      <form action={updatePassword} className="flex flex-col gap-5">
        <PasswordInput id="password" name="password" label="New password" autoComplete="new-password" hint="At least 6 characters." required minLength={6} />
        <PasswordInput id="confirmPassword" name="confirmPassword" label="Confirm new password" autoComplete="new-password" required minLength={6} />
        <SubmitButton size="lg" fullWidth pendingText="Saving...">Save new password</SubmitButton>
      </form>
    </AuthShell>
  );
}
