import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { supportEmail } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/button-styles";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Breaking Books for support, corrections, topic requests, privacy requests or account deletion.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let initialName = "";
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
    initialName = profile?.full_name ?? "";
  }
  return (
    <div className="w-full">
      <section className="bg-mint">
        <Container width="prose" className="py-10 md:py-14">
          <h1 className="text-4xl font-semibold sm:text-5xl">Say hello</h1>
          <p className="mt-3 text-lg text-muted">Found a mistake, want a topic covered, or need help with your account? We read every message.</p>
        </Container>
      </section>
      <Container width="prose" className="grid gap-6 py-10 md:grid-cols-[1fr_250px] md:py-14">
        <section aria-labelledby="form-title" className="rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          <h2 id="form-title" className="text-2xl font-semibold">Send a message</h2>
          {user ? (
            <div className="mt-5"><ContactForm initialName={initialName} /></div>
          ) : (
            <>
              <p className="mt-3 text-muted">The form is for signed-in students so we can reply to your account email. You can also email us directly.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href="/login" className={buttonStyles()}>Log in to send a message</Link>
                <Link href="/signup" className={buttonStyles({ variant: "secondary" })}>Join free</Link>
              </div>
            </>
          )}
        </section>
        <aside className="self-start rounded-3xl bg-marigold-soft p-6">
          <h2 className="flex items-center gap-2 font-sans text-base font-bold text-marigold-ink"><Mail aria-hidden="true" className="h-5 w-5" /> Email us</h2>
          <a href={`mailto:${supportEmail}`} className="mt-2 block break-all font-semibold text-brand-deep underline underline-offset-4">{supportEmail}</a>
          <p className="mt-3 text-sm text-marigold-ink">Please don&apos;t send passwords or ID documents.</p>
        </aside>
      </Container>
    </div>
  );
}
