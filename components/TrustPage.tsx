import type { ReactNode } from "react";

export const trustLink = "text-accent underline underline-offset-2";

export default function TrustPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 pb-12 pt-12 md:px-8 md:pt-20">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-foreground">{title}</h1>
      <div className="space-y-6 leading-relaxed text-muted [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_section>p+p]:mt-3">
        {children}
      </div>
    </div>
  );
}
