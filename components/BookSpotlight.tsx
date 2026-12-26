import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileDown, Sparkles } from "lucide-react";
import type { Book } from "@/lib/books";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";

/** Thin announcement strip that sits at the very top of a page. */
export function BookRibbon({ book }: { book: Book }) {
  return (
    <Link
      href={`/books#${book.slug}`}
      className="group block bg-marigold text-ink no-underline hover:brightness-95"
    >
      <span className="mx-auto flex min-h-11 max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[0.9375rem] font-semibold sm:px-6 lg:px-8">
        <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>
          <span className="font-bold">{book.tagline}:</span> {book.shortName}, only ₹{book.pdfOffer.price} <RegularPrice book={book} className="font-normal" />
          <span className="hidden xl:inline"> for the first {book.pdfOffer.limit} buyers</span>
        </span>
        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />
      </span>
    </Link>
  );
}

/**
 * Large book feature. `size="hero"` for the home page, `size="compact"` for listing pages.
 */
export function BookSpotlight({ book, size = "hero", headingLevel = "h2" }: { book: Book; size?: "hero" | "compact"; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const compact = size === "compact";
  return (
    <section
      aria-labelledby={`spotlight-${book.slug}`}
      className={`relative overflow-hidden rounded-[2rem] bg-brand-deep text-white shadow-[var(--shadow-lift)] ${compact ? "p-5 sm:p-7" : "p-6 sm:p-10"}`}
    >
      {/* decorative glow circles */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-marigold/20" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/5" />

      <div className={`relative grid items-center gap-6 ${compact ? "sm:grid-cols-[140px_1fr_auto]" : "md:grid-cols-[minmax(0,300px)_1fr] md:gap-10"}`}>
        <Link href={`/books#${book.slug}`} className="mx-auto block" tabIndex={-1} aria-hidden="true">
          <Image
            src={book.cover.src}
            alt=""
            width={book.cover.width}
            height={book.cover.height}
            priority={!compact}
            className={`rotate-[-4deg] rounded-xl shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)] ring-4 ring-white/10 ${compact ? "w-32 sm:w-full" : "w-52 sm:w-64 md:w-full"}`}
          />
        </Link>

        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-marigold px-3 py-1 text-sm font-bold text-ink">
            <Sparkles aria-hidden="true" className="h-4 w-4" /> {book.badge}
          </p>
          <Heading id={`spotlight-${book.slug}`} className={`mt-3 font-semibold text-white ${compact ? "text-2xl" : "text-3xl sm:text-[2.6rem] sm:leading-[1.1]"}`}>
            {book.tagline}
          </Heading>
          <p className={`mt-2 font-semibold text-marigold ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
            {book.shortName}
          </p>
          <p className="mt-1 text-sm text-[#CFE3D3]">Class {book.classLevel} · {book.subject} ({book.subjectCode}) · Session {book.session} · by {book.author}</p>
          {!compact && (
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {book.hooks.map((h) => (
                <li key={h} className="flex gap-2 text-[0.9375rem] text-[#E4F1E6]">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-marigold" /> {h}
                </li>
              ))}
            </ul>
          )}
          {!compact && (
            <>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-5xl font-semibold text-white">₹{book.pdfOffer.price}</span>
                <RegularPrice book={book} className="text-2xl text-[#CFE3D3]" />
                <span className="text-[#CFE3D3]">{book.pdfOffer.note}</span>
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href={`/books/${book.slug}/buy`} className={buttonStyles({ variant: "warm", size: "lg" })}>
                  Buy the PDF for ₹{book.pdfOffer.price} <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </Link>
                <a href={book.previewPdf} target="_blank" rel="noopener" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-7 font-semibold text-white no-underline ring-1 ring-inset ring-white/40 hover:bg-white/10">
                  <FileDown aria-hidden="true" className="h-5 w-5" /> Read free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
                </a>
              </div>
            </>
          )}
        </div>

        {compact && (
          <div className="flex flex-col gap-2 sm:items-end">
            <p className="text-center sm:text-right">
              <span className="block font-display text-4xl font-semibold text-white">
                ₹{book.pdfOffer.price} <RegularPrice book={book} className="text-xl font-normal text-[#CFE3D3]" />
              </span>
              <span className="text-sm text-[#CFE3D3]">{book.pdfOffer.note}</span>
            </p>
            <Link href={`/books/${book.slug}/buy`} className={buttonStyles({ variant: "warm", className: "whitespace-nowrap" })}>
              Buy the PDF <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <a href={book.previewPdf} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold text-white no-underline ring-1 ring-inset ring-white/40 hover:bg-white/10">
              <FileDown aria-hidden="true" className="h-4 w-4" /> Free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
