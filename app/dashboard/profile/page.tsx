import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { updateProfile } from "./actions";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { buttonStyles, fieldStyles, labelStyles } from "@/components/ui/button-styles";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, class_level").eq("id", user.id).single();
  const errorText = sp.error || sp.message;

  return (
    <Container width="narrow" className="py-10 md:py-14">
      <Breadcrumb items={[{ label: "My dashboard", href: "/dashboard" }, { label: "Profile" }]} />
      <h1 className="mt-4 text-4xl font-semibold">Your profile</h1>
      <p className="mt-2 text-muted">Keep your name and class up to date.</p>
      <form action={updateProfile} className="mt-8 flex flex-col gap-5 rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        {errorText && <Notice tone="error">{String(errorText)}</Notice>}
        {sp.success && <Notice tone="success">Profile updated.</Notice>}
        <Input id="email" name="email" type="email" label="Email" value={user.email ?? ""} disabled hint="Your sign-in email can't be changed here." />
        <Input id="full_name" name="full_name" label="Full name" autoComplete="name" defaultValue={profile?.full_name ?? ""} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="class_level" className={labelStyles}>Class</label>
          <select id="class_level" name="class_level" defaultValue={profile?.class_level ?? ""} className={fieldStyles}>
            <option value="">Select your class</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
            <option value="other">Other (teacher, parent…)</option>
          </select>
        </div>
        <div className="mt-2 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Link href="/dashboard" className={buttonStyles({ variant: "ghost" })}>Cancel</Link>
          <SubmitButton pendingText="Saving...">Save changes</SubmitButton>
        </div>
      </form>
    </Container>
  );
}
