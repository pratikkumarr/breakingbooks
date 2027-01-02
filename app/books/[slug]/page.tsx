import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpenText, CheckCircle2, Clock, Download, ListChecks, ScrollText, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Notice } from "@/components/ui/Notice";
import { BookPreviewButton } from "@/components/BookPreviewButton";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";
import { books, getBook } from "@/lib/books";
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
  if (!book) return { title: "Book not found", robots: { index: false } };
  const title = `${book.title} Question Bank ${book.session}`;
  const canonical = `/books/${book.slug}`;
  return {
    title,
    description: book.summary,
    alternates: { canonical },
    openGraph: { url: canonical, title, description: book.summary, images: ["/share-image.png"] },
  };
}

const featureIcons = [BookOpenText, ListChecks, ScrollText];
const textLink = "font-semibold text-brand underline underline-offset-4";

/**
 * One page per book: details and checkout together. (The old /books/[slug]/buy redirects here.)
 * The price comes from the server (launch offer + paid order count).
 * The paid PDF is delivered by /api/books/[slug]/download after a server-side check.
 */
export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const ownedSlugs = user ? await getOwnedBookSlugs(supabase, user.id) : new Map<string, string | null>();
  const owned = ownedSlugs.has(book.slug);

  let offer: OfferState | null = null;
  const db = serviceClient();
  if (db && razorpayConfigured()) {
    try {
      offer = await getOfferState(db, book);
    } catch (err) {
      console.error("book page: offer state failed (has the book_orders migration been run?)", err);
    }
  }

  const otherBooks = books.filter((b) => b.slug !== book.slug && !ownedSlugs.has(b.slug));

  return (
    <Container width="wide" className="py-6 md:py-10">
      <Breadcrumb items={[{ label: "Books", href: "/books" }, { label: `${book.subject} (${book.subjectCode})` }]} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[360px_1fr] lg:gap-12">
        <div>
          <Image src={book.cover.src} alt={`Cover of ${book.title}`} width={book.cover.width} height={book.cover.height} priority className="mx-auto w-64 rounded-2xl shadow-[var(--shadow-lift)] lg:w-full" />
          <BookPreviewButton href={book.previewPdf} bookTitle={book.title} className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true, className: "mt-6" })} />
          <p className="mt-2 text-center text-sm text-muted">{book.previewPages}.</p>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="warm">Session {book.session}</Badge>
            <Badge tone="brand">Class {book.classLevel}</Badge>
            <Badge tone="outline">{book.subject} ({book.subjectCode})</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{book.title}</h1>
          <p className="mt-2 text-xl font-semibold text-brand">{book.shortName}</p>
          <p className="mt-2 text-muted">by <span className="font-semibold text-ink">{book.author}</span> · {book.pages} pages · PDF</p>
          <p className="mt-4 max-w-2xl text-lg">{book.summary}</p>

          <section id="buy" aria-label="Buy this book" className="mt-6 max-w-2xl scroll-mt-24 rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8">
            {owned ? (
              <div className="flex flex-col gap-4">
                <Notice tone="success">This book is in your library. Download it any time from here or from My Books.</Notice>
                <a href={`/api/books/${book.slug}/download`} className={buttonStyles({ size: "lg", fullWidth: true })}>
                  <Download aria-hidden="true" className="h-5 w-5" /> Download the PDF
                </a>
                <Link href="/books#my-books" className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true })}>Go to My Books</Link>
              </div>
            ) : !offer ? (
              <div className="text-center">
                <p className="inline-flex items-center gap-2 rounded-full bg-marigold-soft px-4 py-1.5 text-sm font-bold text-marigold-ink">
                  <Clock aria-hidden="true" className="h-4 w-4" /> Payments opening soon
                </p>
                <p className="mt-5 text-lg">
                  We&apos;re setting up secure online payments. As soon as they open, you&apos;ll be able to buy and download the PDF right here.
                </p>
              </div>
            ) : offer.price == null ? (
              <div className="text-center">
                <p className="text-lg font-semibold">The launch offer has ended.</p>
                <p className="mt-2 text-muted">The new price will be announced soon. Email us if you&apos;d like to be told when it&apos;s available.</p>
              </div>
            ) : (
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-5xl font-semibold text-ink">₹{offer.price}</span>
                  {offer.launch && <RegularPrice book={book} className="text-2xl text-muted" />}
                  {offer.launch && <span className="rounded-full bg-marigold-soft px-3 py-1 text-sm font-bold text-marigold-ink">{book.pdfOffer.note}</span>}
                </p>
                <ul className="mt-5 flex flex-col gap-2">
                  {["Instant PDF download after payment", "Read on phone, tablet or computer", "Download again any time from My Books"].map((t) => (
                    <li key={t} className="flex gap-2.5"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand" />{t}</li>
                  ))}
                </ul>
                <div className="mt-6">
                  {user ? (
                    <BuyButton slug={book.slug} label={`Pay ₹${offer.price} and get the PDF`} />
                  ) : (
                    <div className="flex flex-col gap-3">
                      <Link href={`/login?next=${encodeURIComponent(`/books/${book.slug}`)}`} className={buttonStyles({ variant: "warm", size: "lg", fullWidth: true })}>
                        Log in to buy
                      </Link>
                      <p className="text-center text-sm text-muted">
                        Your PDF is saved to your account, so you can download it again later. New here?{" "}
                        <Link href="/signup" className={textLink}>Create a free account</Link>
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
            <p className="mt-5 border-t border-line pt-5 text-center text-sm text-muted">
              By paying you agree to our <Link href="/terms" className={textLink}>terms</Link> and{" "}
              <Link href="/refunds" className={textLink}>refund and delivery policy</Link>.
              Questions? Email <a href={`mailto:${supportEmail}`} className={textLink}>{supportEmail}</a>.
            </p>
          </section>
        </div>
      </div>

      <section aria-labelledby="inside-title" className="mt-12 md:mt-16">
        <h2 id="inside-title" className="text-2xl font-semibold sm:text-3xl">What&apos;s inside</h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {book.features.map((f, j) => {
            const Icon = featureIcons[j % featureIcons.length];
            return (
              <li key={f.title} className="rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)]">
                <Icon aria-hidden="true" className="h-8 w-8 text-brand" />
                <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-[0.9375rem] text-muted">{f.text}</p>
              </li>
            );
          })}
        </ul>
        <h2 className="mt-10 text-2xl font-semibold">{book.tagline}</h2>
        <ul className="mt-4 grid max-w-4xl gap-2 sm:grid-cols-2">
          {book.hooks.map((h) => (
            <li key={h} className="flex gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand" />{h}</li>
          ))}
        </ul>
      </section>

      {otherBooks.length > 0 && (
        <section aria-labelledby="other-title" className="mt-12 md:mt-16">
          <h2 id="other-title" className="text-2xl font-semibold">Also from Breaking Books</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {otherBooks.map((b) => (
              <li key={b.slug}>
                <Link href={`/books/${b.slug}`} className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-surface p-4 no-underline shadow-[var(--shadow-card)] hover:border-brand hover:shadow-[var(--shadow-lift)]">
                  <Image src={b.cover.src} alt="" width={96} height={96} className="h-24 w-24 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-semibold leading-snug text-ink group-hover:text-brand">{b.subject} ({b.subjectCode})</span>
                    <span className="block text-sm text-muted">Class {b.classLevel} · {b.shortName}</span>
                    <span className="mt-1 block font-semibold text-ink">₹{b.pdfOffer.price} <RegularPrice book={b} className="font-normal text-muted" /></span>
                  </span>
                  <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
