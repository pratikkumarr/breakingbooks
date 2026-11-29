import { createClient } from "@/utils/supabase/server";
import type { Metadata } from "next";
import Link from "next/link";
import { supportEmail } from "@/lib/site";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Breaking Books for support, corrections, privacy requests or account deletion.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let initialName = "";

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    if (profile?.full_name) {
      initialName = profile.full_name;
    }
  }

  return (
    <div className="flex-1 w-full max-w-3xl mx-auto p-4 md:p-8 pt-20">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Contact Us</h1>
        <p className="text-muted mt-2 text-lg">
          Send questions, corrections, privacy requests or account deletion requests to{" "}
          <a href={"mailto:" + supportEmail} className="break-all text-accent underline">{supportEmail}</a>.
        </p>
      </div>

      {user ? <ContactForm initialName={initialName} /> : (
        <p className="text-center text-muted">
          You can email us directly or <Link href="/login" className="text-accent underline">sign in</Link> to use the contact form.
        </p>
      )}
    </div>
  );
}
