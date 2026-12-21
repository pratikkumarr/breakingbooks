import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

/** Long-form page layout for About and the legal pages. */
export default function TrustPage({ title, eyebrow, lead, updated, children }: {
  title: string;
  eyebrow?: string;
  lead?: ReactNode;
  updated?: { iso: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="w-full">
      <section className="bg-mint">
        <Container width="prose" className="py-10 md:py-14">
          {eyebrow && <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand">{eyebrow}</p>}
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
          {lead && <p className="mt-4 text-lg text-muted">{lead}</p>}
          {updated && <p className="mt-4 text-sm text-muted">Last updated <time dateTime={updated.iso}>{updated.label}</time></p>}
        </Container>
      </section>
      <Container width="prose" className="py-10 md:py-14">
        <div className="prose-page rounded-3xl bg-surface p-6 text-[1.0625rem] leading-[1.75] shadow-[var(--shadow-card)] sm:p-10 [&>*:first-child]:mt-0 [&>section:first-child>h2]:mt-0">
          {children}
        </div>
      </Container>
    </div>
  );
}
