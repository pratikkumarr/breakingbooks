import type { Book } from "@/lib/books";

/** Card colours that match each cover. Shared by the ads and the Books page. */
export const bookToneStyles: Record<Book["tone"], string> = {
  lavender: "bg-linear-to-br from-lavender to-lavender-strong ring-1 ring-inset ring-ink/10",
  mint: "bg-linear-to-br from-mint-soft to-mint-strong ring-1 ring-inset ring-ink/10",
};

/** Shadow that follows the outline of the cut-out cover. */
export const bookCoverShadow = "drop-shadow-[0_14px_16px_rgba(29,43,33,0.35)]";
