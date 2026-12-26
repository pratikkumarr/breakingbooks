import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Clock, Download, FileDown, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Notice } from "@/components/ui/Notice";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";
import { getBook } from "@/lib/books";
import { supportEmail } from "@/lib/site";
import { createClient } from "@/utils/supabase/server";
import { getOfferState, getOwnedBookSlugs, serviceClient, type OfferState } from "@/lib/orders";
import { razorpayConfigured, razorpayTestMode } from "@/lib/razorpay";
import { BuyButton } from "./BuyButton";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = getBook(slug);
  return { title: book ? `Buy: ${book.title}` : "Book not found", robots: { index: false, follow: true } };
}

/**
 * Checkout. The price comes from the server (launch offer + paid order count).
 * The paid PDF is delivered by /api/books/[slug]/download after a server-side check.
 */
export default async function BuyPage({ params }: Props) {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const owned = user ? (await getOwnedBookSlugs(supabase, user.id)).has(book.slug) : false;

  let offer: OfferState | null = null;
  const db = serviceClient();
  if (db && razorpayConfigured()) {
    try {
      offer = await getOfferState(db, book);
    } catch (err) {
      console.error("buy page: offer state failed (has the book_orders migration been run?)", err);
    }
  }

  const buyPath = `/books/${book.slug}/buy`;

  return (
    <Container width="narrow" className="py-12 md:py-16">
      <div className="rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] sm:p-10">
        <div className="flex flex-col items-center text-center">
          <Image src={book.cover.src} alt="" width={160} height={160} className="h-40 w-40 rounded-2xl shadow-[var(--shadow-card)]" />
          <p className="mt-6 text-sm font-bold uppercase tracking-wide text-marigold-ink">{book.badge}</p>
          <h1 className="mt-2 text-3xl font-semibold">{book.shortName}</h1>
          <p className="mt-2 text-muted">{book.title} · {book.session} · PDF</p>
        </div>

        {owned ? (
          <div className="mt-8 flex flex-col gap-4">
            <Notice tone="success">This book is in your library. Download it any time from here or from My Books.</Notice>
            <a href={`/api/books/${book.slug}/download`} className={buttonStyles({ size: "lg", fullWidth: true })}>
              <Download aria-hidden="true" className="h-5 w-5" /> Download the PDF
            </a>
            <Link href="/books#my-books" className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true })}>Go to My Books</Link>
          </div>
        ) : !offer ? (
          <div className="mt-8 text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-marigold-soft px-4 py-1.5 text-sm font-bold text-marigold-ink">
              <Clock aria-hidden="true" className="h-4 w-4" /> Payments opening soon
            </p>
            <p className="mt-5 text-lg">
              We&apos;re setting up secure online payments. As soon as they open, you&apos;ll be able to buy and download the PDF right here.
            </p>
          </div>
        ) : offer.price == null ? (
          <div className="mt-8 text-center">
            <p className="text-lg font-semibold">The launch offer has ended.</p>
            <p className="mt-2 text-muted">The new price will be announced soon. Email us if you&apos;d like to be told when it&apos;s available.</p>
          </div>
        ) : (
          <div className="mt-8">
            <div className="rounded-2xl bg-marigold-soft p-5 text-center">
              <p className="text-4xl font-bold text-ink">
                ₹{offer.price}
                {offer.launch && <> <RegularPrice book={book} className="text-2xl font-normal text-muted" /></>}
              </p>
              {offer.launch && <p className="mt-1 font-semibold text-marigold-ink">{book.pdfOffer.note}</p>}
            </div>
            <ul className="mt-6 flex flex-col gap-2.5">
              {["Instant PDF download after payment", "Read on phone, tablet or computer", "Download again any time from My Books"].map((t) => (
                <li key={t} className="flex gap-2.5"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand" />{t}</li>
              ))}
            </ul>
            <div className="mt-7">
              {user ? (
                <BuyButton slug={book.slug} label={`Pay ₹${offer.price} and get the PDF`} />
              ) : (
                <div className="flex flex-col gap-3">
                  <Link href={`/login?next=${encodeURIComponent(buyPath)}`} className={buttonStyles({ variant: "warm", size: "lg", fullWidth: true })}>
                    Log in to buy
                  </Link>
                  <p className="text-center text-sm text-muted">
                    Your PDF is saved to your account, so you can download it again later. New here?{" "}
                    <Link href="/signup" className="font-semibold text-brand underline underline-offset-4">Create a free account</Link>
                  </p>
                </div>
              )}
            </div>
            <p className="mt-5 flex items-start justify-center gap-2 text-center text-sm text-muted">
              <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              Secure payment by Razorpay: UPI, cards, net banking and wallets. We never see your card or bank details.
            </p>
            {razorpayTestMode() && (
              <Notice tone="warm" className="mt-4">Test mode: no real money is charged. Use Razorpay&apos;s test UPI ID or test cards.</Notice>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6">
          <a href={book.previewPdf} target="_blank" rel="noopener" className={buttonStyles({ variant: "secondary", fullWidth: true })}>
            <FileDown aria-hidden="true" className="h-5 w-5" /> Read the free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
          <p className="text-center text-sm text-muted">
            By paying you agree to our <Link href="/terms" className="font-semibold text-brand underline underline-offset-4">terms</Link> and{" "}
            <Link href="/refunds" className="font-semibold text-brand underline underline-offset-4">refund and delivery policy</Link>.
            Questions? Email <a href={`mailto:${supportEmail}`} className="font-semibold text-brand underline underline-offset-4">{supportEmail}</a>.
          </p>
        </div>
      </div>
    </Container>
  );
}
