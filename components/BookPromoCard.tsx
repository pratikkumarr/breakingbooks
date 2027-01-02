import Image from "next/image";
import Link from "next/link";
import { FileDown } from "lucide-react";
import type { Book } from "@/lib/books";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";

/** Compact "get the book" card for course and lesson sidebars. */
export function BookPromoCard({ book }: { book: Book }) {
  return (
    <aside aria-labelledby={`promo-${book.slug}`} className="overflow-hidden rounded-3xl bg-marigold-soft p-5 shadow-[var(--shadow-card)]">
      <div className="flex gap-4">
        <Image src={book.cover.src} alt="" width={96} height={96} className="h-24 w-24 shrink-0 rounded-xl shadow-[var(--shadow-card)]" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-marigold-ink">{book.badge}</p>
          <h2 id={`promo-${book.slug}`} className="mt-1 text-lg font-semibold leading-snug">{book.tagline}</h2>
          <p className="mt-1 text-sm font-semibold text-brand-deep">{book.shortName}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-marigold-ink">{book.pdfOffer.note}: <strong className="text-lg text-ink">₹{book.pdfOffer.price}</strong> <RegularPrice book={book} /></p>
      <div className="mt-4 flex flex-col gap-2">
        <Link href={`/books/${book.slug}`} className={buttonStyles({ size: "sm", fullWidth: true })}>Get the PDF for ₹{book.pdfOffer.price}</Link>
        <a href={book.previewPdf} target="_blank" rel="noopener" className={buttonStyles({ variant: "secondary", size: "sm", fullWidth: true })}>
          <FileDown aria-hidden="true" className="h-4 w-4" /> Free preview<span className="sr-only"> (PDF, opens in a new tab)</span>
        </a>
      </div>
    </aside>
  );
}
