import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/button-styles";
import { NotesIllustration } from "@/components/Illustrations";

export default function NotFound() {
  return (
    <Container width="narrow" className="flex flex-1 flex-col items-center justify-center py-16 text-center md:py-24">
      <NotesIllustration className="w-48" />
      <p className="mt-4 font-display text-6xl font-semibold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">This page has gone missing</h1>
      <p className="mt-3 text-lg text-muted">The link may be old, or the page may have moved. Let&apos;s get you back to studying.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/courses" className={buttonStyles({ size: "lg" })}>Browse courses</Link>
        <Link href="/" className={buttonStyles({ variant: "secondary", size: "lg" })}>Go home</Link>
      </div>
    </Container>
  );
}
