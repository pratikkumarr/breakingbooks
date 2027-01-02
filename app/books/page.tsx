import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Download } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { BookPreviewButton } from "@/components/BookPreviewButton";
import { bookCoverShadow, bookToneStyles } from "@/components/book-styles";
import { RegularPrice } from "@/components/RegularPrice";
import { buttonStyles } from "@/components/ui/button-styles";
import { books } from "@/lib/books";
import { createClient } from "@/utils/supabase/server";
import { getOwnedBookSlugs } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Books",
  description: "CBSE Class 10 IT (402) and AI (417) Practice Question Banks 2026-27 by Pratik Kumar: revision notes, 740+ questions and 5 sample papers in each. Free previews; PDFs available online only.",
  alternates: { canonical: "/books" },
};

const downloadHref = (slug: string) => `/api/books/${slug}/download`;
const boughtOn = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null;

export default async function BooksPage() {
  // Buyers see their purchased books first, with downloads. Ownership is read
  // with the user's own client (RLS); the download route checks it again.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const owned = user ? await getOwnedBookSlugs(supabase, user.id) : new Map<string, string | null>();
  const myBooks = books.filter((b) => owned.has(b.slug));

  return (
    <div className="w-full">
      {myBooks.length > 0 ? (
        <section id="my-books" aria-labelledby="my-books-title" className="scroll-mt-24 bg-mint">
          <Container width="wide" className="py-10 md:py-14">
            <h1 id="my-books-title" className="text-4xl font-semibold sm:text-5xl">My Books</h1>
            <p className="mt-3 max-w-2xl text-lg text-brand-deep">Your purchased books. Download them here any time, on any device where you&apos;re logged in.</p>
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {myBooks.map((b) => (
                <li key={b.slug} className="flex flex-col gap-5 rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
                  <Image src={b.cover.src} alt="" width={112} height={112} priority className="h-28 w-28 shrink-0 rounded-2xl shadow-[var(--shadow-card)]" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h2 className="text-xl font-semibold leading-snug">{b.shortName}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {b.title} · {b.session}
                      {boughtOn(owned.get(b.slug)) && <> · Bought {boughtOn(owned.get(b.slug))}</>}
                    </p>
                    <a href={downloadHref(b.slug)} className={buttonStyles({ size: "lg", className: "mt-4 sm:self-start" })}>
                      <Download aria-hidden="true" className="h-5 w-5" /> Download PDF
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : (
        <section className="bg-marigold-soft">
          <Container width="wide" className="py-10 md:py-14">
            <h1 className="text-4xl font-semibold sm:text-5xl">Books by Breaking Books</h1>
            <p className="mt-3 max-w-2xl text-lg text-marigold-ink">Question banks, sample papers and notes made for board exams. Read a free preview before you buy.</p>
          </Container>
        </section>
      )}

      <Container width="wide" className="py-10 md:py-14">
        {myBooks.length > 0 && <h2 className="mb-8 text-3xl font-semibold">All books</h2>}
        <ul className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {books.map((book) => {
            const isOwned = owned.has(book.slug);
            return (
              <li key={book.slug} id={book.slug} className={`flex scroll-mt-24 flex-col rounded-[2rem] shadow-[var(--shadow-card)] ${bookToneStyles[book.tone]}`}>
                <Link href={`/books/${book.slug}`} tabIndex={-1} aria-hidden="true" className="block px-6 pt-8">
                  <Image src={book.cutout.src} alt="" width={book.cutout.width} height={book.cutout.height} priority className={`mx-auto h-72 w-auto lg:h-80 ${bookCoverShadow}`} />
                </Link>
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="warm">Session {book.session}</Badge>
                    <Badge tone="outline">Class {book.classLevel}</Badge>
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                    <Link href={`/books/${book.slug}`} className="text-ink no-underline hover:text-brand">{book.subject} ({book.subjectCode})</Link>
                  </h2>
                  <p className="mt-1 font-semibold text-brand">{book.shortName}</p>
                  <p className="mt-1 text-sm text-ink/80">by {book.author} · {book.pages} pages · PDF</p>
                  <ul className="mt-4 space-y-1.5">
                    {book.features.map((f) => (
                      <li key={f.title} className="flex gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />{f.title}</li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    {!isOwned && (
                      <p className="mb-4 flex flex-wrap items-baseline gap-x-3">
                        <span className="font-display text-5xl font-semibold">₹{book.pdfOffer.price}</span>
                        <RegularPrice book={book} className="text-xl text-ink/75" />
                        <span className="text-sm font-semibold text-ink/80">{book.pdfOffer.note}</span>
                      </p>
                    )}
                    <div className="flex flex-col gap-3 lg:flex-row">
                      {isOwned ? (
                        <a href={downloadHref(book.slug)} className={buttonStyles({ size: "lg", className: "lg:flex-1" })}>
                          <Download aria-hidden="true" className="h-5 w-5" /> Download PDF
                        </a>
                      ) : (
                        <Link href={`/books/${book.slug}`} className={buttonStyles({ size: "lg", className: "lg:flex-1" })}>
                          Buy the {book.subjectShort} book <ArrowRight aria-hidden="true" className="h-5 w-5" />
                        </Link>
                      )}
                      <BookPreviewButton href={book.previewPdf} bookTitle={book.title} className={buttonStyles({ variant: "secondary", size: "lg", className: "lg:flex-1" })} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </div>
  );
}
