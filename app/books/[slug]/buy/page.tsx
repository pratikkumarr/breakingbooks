import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, FileDown } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/button-styles";
import { getBook } from "@/lib/books";
import { supportEmail } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = getBook(slug);
  return { title: book ? `Buy: ${book.title}` : "Book not found", robots: { index: false, follow: true } };
}

/**
 * Checkout placeholder. Payments (Razorpay or Cashfree) will be added here.
 * The paid PDF must be delivered from server code after payment verification —
 * never from /public.
 */
export default async function BuyPage({ params }: Props) {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) notFound();
  return (
    <Container width="narrow" className="py-12 md:py-16">
      <div className="rounded-3xl bg-surface p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
        <Image src={book.cover.src} alt="" width={160} height={160} className="mx-auto h-40 w-40 rounded-2xl shadow-[var(--shadow-card)]" />
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-marigold-soft px-4 py-1.5 text-sm font-bold text-marigold-ink">
          <Clock aria-hidden="true" className="h-4 w-4" /> Payments opening soon
        </p>
        <h1 className="mt-4 text-3xl font-semibold">{book.title}</h1>
        <p className="mt-2 text-muted">Complete PDF · ₹{book.pdfOffer.price} ({book.pdfOffer.note.toLowerCase()})</p>
        <p className="mt-5 text-lg">
          We&apos;re setting up secure online payments. As soon as they open, you&apos;ll be able to buy and download the PDF right here.
        </p>
        <div className="mt-7 flex flex-col gap-3">
          <a href={book.previewPdf} target="_blank" rel="noopener" className={buttonStyles({ size: "lg", fullWidth: true })}>
            <FileDown aria-hidden="true" className="h-5 w-5" /> Read the free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
          <Link href={`/books#${book.slug}`} className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true })}>Back to the book</Link>
        </div>
        <p className="mt-6 text-sm text-muted">
          Questions? Email <a href={`mailto:${supportEmail}`} className="font-semibold text-brand underline underline-offset-4">{supportEmail}</a>.
        </p>
      </div>
    </Container>
  );
}
