"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/button-styles";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <Container width="narrow" className="flex flex-1 flex-col items-center justify-center py-16 text-center md:py-24">
      <h1 className="text-3xl font-semibold sm:text-4xl">Something went wrong</h1>
      <p className="mt-3 text-lg text-muted">This page couldn&apos;t load. Please try again. If it keeps happening, tell us on the contact page.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => reset()} className={buttonStyles({ size: "lg" })}>Try again</button>
        <Link href="/" className={buttonStyles({ variant: "secondary", size: "lg" })}>Go home</Link>
      </div>
    </Container>
  );
}
