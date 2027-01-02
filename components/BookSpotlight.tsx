import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileDown, Sparkles } from "lucide-react";
import type { Book } from "@/lib/books";
import { bookCoverShadow, bookToneStyles } from "@/components/book-styles";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";

/** "IT (402) and AI (417)" */
function subjectList(books: Book[]) {
  return books.map((b) => `${b.subjectShort} (${b.subjectCode})`).join(" and ");
}

/** Thin announcement strip that sits at the very top of a page. Covers every book given. */
export function BookRibbon({ books }: { books: Book[] }) {
  if (!books.length) return null;
  const [first] = books;
  const single = books.length === 1;
  const cheapest = Math.min(...books.map((b) => b.pdfOffer.price));
  const sameOffer = books.every((b) => b.pdfOffer.price === first.pdfOffer.price && b.pdfOffer.regularPrice === first.pdfOffer.regularPrice);
  return (
    <Link
      href={single ? `/books/${first.slug}` : "/books"}
      className="group block bg-marigold text-ink no-underline hover:brightness-95"
    >
      <span className="mx-auto flex min-h-11 max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[0.9375rem] font-semibold sm:px-6 lg:px-8">
        <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>
          <span className="font-bold">{single ? first.tagline : `Aim for 100/100 in Class ${first.classLevel} ${subjectList(books)}`}:</span>{" "}
          {first.shortName}, {sameOffer ? <>only ₹{cheapest} <RegularPrice book={first} className="font-normal" />{!single && " each"}</> : <>from ₹{cheapest}</>}
          {sameOffer && <span className="hidden xl:inline"> for the first {first.pdfOffer.limit} buyers</span>}
        </span>
        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />
      </span>
    </Link>
  );
}

/**
 * Book promotion for any page: one book gets the single feature, two or more share one banner.
 * `size="hero"` for the home page, `size="compact"` for listing pages.
 */
export function BookPromo({ books, size = "hero" }: { books: Book[]; size?: "hero" | "compact" }) {
  if (!books.length) return null;
  if (books.length === 1) return <BookSpotlight book={books[0]} size={size} />;

  const compact = size === "compact";
  return (
    <section
      aria-labelledby="book-promo-title"
      className={`relative overflow-hidden rounded-[2rem] bg-marigold-soft text-ink shadow-[var(--shadow-card)] ${compact ? "p-5 sm:p-7" : "p-6 sm:p-10"}`}
    >
      {/* decorative glow circles */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-marigold/25" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/50" />

      <div className="relative">
        <p className="inline-flex items-center gap-2 rounded-full bg-marigold px-3 py-1 text-sm font-bold text-ink">
          <Sparkles aria-hidden="true" className="h-4 w-4" /> Must-have for board exams
        </p>
        <h2 id="book-promo-title" className={`mt-3 font-semibold text-ink ${compact ? "text-2xl" : "text-3xl sm:text-[2.6rem] sm:leading-[1.1]"}`}>
          Aim for 100/100 in Class {books[0].classLevel} {subjectList(books)}
        </h2>
        <p className={`mt-2 font-semibold text-brand ${compact ? "text-base" : "text-lg sm:text-xl"}`}>{books[0].shortName}</p>

        <ul className={`grid lg:grid-cols-2 ${compact ? "mt-5 gap-4" : "mt-8 gap-6"}`}>
          {books.map((book) => (
            <li key={book.slug} className={`flex flex-col gap-5 rounded-3xl shadow-[var(--shadow-card)] sm:flex-row sm:items-center ${bookToneStyles[book.tone]} ${compact ? "p-4 sm:px-5" : "p-5 sm:gap-7 sm:p-7 lg:gap-5 lg:p-5 xl:gap-7 xl:p-7"}`}>
              <Link href={`/books/${book.slug}`} className="mx-auto block shrink-0 sm:mx-0" tabIndex={-1} aria-hidden="true">
                <Image
                  src={book.cutout.src}
                  alt=""
                  width={book.cutout.width}
                  height={book.cutout.height}
                  priority={!compact}
                  className={`w-auto ${bookCoverShadow} ${compact ? "h-36" : "h-72 lg:h-48 xl:h-64"}`}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <h3 className={`font-semibold text-ink ${compact ? "text-lg" : "text-2xl lg:text-xl xl:text-[1.375rem]"}`}>{book.subject} <span className={compact ? "" : "block"}>({book.subjectCode})</span></h3>
                <p className="mt-1 text-sm text-ink/80">Class {book.classLevel} · Session {book.session}{compact && <> · by {book.author}</>}</p>
                {!compact && (
                  <ul className="mt-3 space-y-1.5">
                    {book.features.map((f) => (
                      <li key={f.title} className="flex gap-2 text-[0.9375rem] font-semibold text-ink">
                        <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" /> {f.title}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                  <span className={`font-display font-semibold text-ink ${compact ? "text-3xl" : "text-5xl"}`}>₹{book.pdfOffer.price}</span>
                  <RegularPrice book={book} className="text-xl text-ink/75" />
                  <span className="text-sm font-semibold text-ink/80">{book.pdfOffer.note}</span>
                </p>
                <div className={`mt-4 flex gap-2 ${compact ? "flex-wrap" : "flex-col"}`}>
                  <Link href={`/books/${book.slug}`} className={buttonStyles({ className: `whitespace-nowrap ${compact ? "flex-1 sm:flex-none" : ""}` })}>
                    Buy the {book.subjectShort} PDF <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <a href={book.previewPdf} target="_blank" rel="noopener" className={`inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold text-ink no-underline ring-1 ring-inset ring-ink/50 hover:bg-white/40 ${compact ? "flex-1 sm:flex-none" : ""}`}>
                    <FileDown aria-hidden="true" className="h-4 w-4" /> Free preview<span className="sr-only"> of the {book.subjectShort} book (PDF, opens in a new tab)</span>
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Large feature for a single book. `size="hero"` for the home page, `size="compact"` for listing pages.
 */
export function BookSpotlight({ book, size = "hero", headingLevel = "h2" }: { book: Book; size?: "hero" | "compact"; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const compact = size === "compact";
  return (
    <section
      aria-labelledby={`spotlight-${book.slug}`}
      className={`relative overflow-hidden rounded-[2rem] bg-marigold-soft text-ink shadow-[var(--shadow-card)] ${compact ? "p-5 sm:p-7" : "p-6 sm:p-10"}`}
    >
      {/* decorative glow circles */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-marigold/25" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/50" />

      <div className={`relative grid items-center gap-6 ${compact ? "sm:grid-cols-[140px_1fr_auto]" : "md:grid-cols-[minmax(0,300px)_1fr] md:gap-10"}`}>
        <Link href={`/books/${book.slug}`} className="mx-auto block" tabIndex={-1} aria-hidden="true">
          <Image
            src={book.cutout.src}
            alt=""
            width={book.cutout.width}
            height={book.cutout.height}
            priority={!compact}
            className={`${bookCoverShadow} ${compact ? "h-36 w-auto" : "w-52 sm:w-64"}`}
          />
        </Link>

        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-marigold px-3 py-1 text-sm font-bold text-ink">
            <Sparkles aria-hidden="true" className="h-4 w-4" /> {book.badge}
          </p>
          <Heading id={`spotlight-${book.slug}`} className={`mt-3 font-semibold text-ink ${compact ? "text-2xl" : "text-3xl sm:text-[2.6rem] sm:leading-[1.1]"}`}>
            {book.tagline}
          </Heading>
          <p className={`mt-2 font-semibold text-brand ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
            {book.shortName}
          </p>
          <p className="mt-1 text-sm text-muted">Class {book.classLevel} · {book.subject} ({book.subjectCode}) · Session {book.session} · by {book.author}</p>
          {!compact && (
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {book.hooks.map((h) => (
                <li key={h} className="flex gap-2 text-[0.9375rem] text-ink">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> {h}
                </li>
              ))}
            </ul>
          )}
          {!compact && (
            <>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-5xl font-semibold text-ink">₹{book.pdfOffer.price}</span>
                <RegularPrice book={book} className="text-2xl text-muted" />
                <span className="text-muted">{book.pdfOffer.note}</span>
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href={`/books/${book.slug}`} className={buttonStyles({ variant: "warm", size: "lg" })}>
                  Buy the PDF for ₹{book.pdfOffer.price} <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </Link>
                <a href={book.previewPdf} target="_blank" rel="noopener" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-7 bg-surface font-semibold text-ink no-underline ring-1 ring-inset ring-line-strong hover:text-brand hover:ring-brand">
                  <FileDown aria-hidden="true" className="h-5 w-5" /> Read free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
                </a>
              </div>
            </>
          )}
        </div>

        {compact && (
          <div className="flex flex-col gap-2 sm:items-end">
            <p className="text-center sm:text-right">
              <span className="block font-display text-4xl font-semibold text-ink">
                ₹{book.pdfOffer.price} <RegularPrice book={book} className="text-xl font-normal text-muted" />
              </span>
              <span className="text-sm text-muted">{book.pdfOffer.note}</span>
            </p>
            <Link href={`/books/${book.slug}`} className={buttonStyles({ variant: "warm", className: "whitespace-nowrap" })}>
              Buy the PDF <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <a href={book.previewPdf} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm bg-surface font-semibold text-ink no-underline ring-1 ring-inset ring-line-strong hover:text-brand hover:ring-brand">
              <FileDown aria-hidden="true" className="h-4 w-4" /> Free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
