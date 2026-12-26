import type { Book } from "@/lib/books";

/**
 * Struck-through regular price, shown next to the launch price.
 * This is the price really charged once the launch copies are sold (see lib/orders.ts).
 */
export function RegularPrice({ book, className = "" }: { book: Book; className?: string }) {
  const { price, regularPrice } = book.pdfOffer;
  if (!regularPrice || regularPrice <= price) return null;
  return (
    <>
      <span className="sr-only"> Regular price </span>
      <s className={className}>₹{regularPrice}</s>
    </>
  );
}
