import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BookOpenText, CheckCircle2, Download, FileDown, ListChecks, ScrollText } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/button-styles";
import { books } from "@/lib/books";
import { createClient } from "@/utils/supabase/server";
import { getOwnedBookSlugs } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Books",
  description: "CBSE Class 10 IT (402) Practice Question Bank 2026-27 by Pratik Kumar: revision notes, 750+ questions and 5 sample papers. Free preview; PDF available online only.",
  alternates: { canonical: "/books" },
};

const featureIcons = [BookOpenText, ListChecks, ScrollText];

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
        {books.map((book, i) => (
          <article key={book.slug} id={book.slug} aria-labelledby={`${book.slug}-title`} className="scroll-mt-24">
            <div className="grid gap-10 lg:grid-cols-[400px_1fr]">
              <div>
                <Image src={book.cover.src} alt={`Cover of ${book.title}`} width={book.cover.width} height={book.cover.height} priority={i === 0} className="mx-auto w-72 rounded-2xl shadow-[var(--shadow-lift)] lg:w-full" />
                <a href={book.previewPdf} target="_blank" rel="noopener" className={buttonStyles({ variant: "secondary", size: "lg", fullWidth: true, className: "mt-6" })}>
                  <FileDown aria-hidden="true" className="h-5 w-5" /> Read the free preview (PDF)<span className="sr-only"> opens in a new tab</span>
                </a>
                <p className="mt-2 text-center text-sm text-muted">{book.previewPages}.</p>
              </div>

              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="warm">Session {book.session}</Badge>
                  <Badge tone="brand">Class {book.classLevel}</Badge>
                  <Badge tone="outline">{book.subject} ({book.subjectCode})</Badge>
                </div>
                <p className="mt-4 inline-flex rounded-full bg-marigold-soft px-3 py-1 text-sm font-bold text-marigold-ink">{book.badge}</p>
                <h2 id={`${book.slug}-title`} className="mt-3 text-3xl font-semibold sm:text-4xl">{book.tagline}</h2>
                <p className="mt-1 text-xl font-semibold text-brand">{book.shortName}</p>
                <p className="mt-2 text-muted">{book.title}</p>
                <p className="mt-3">by <span className="font-semibold">{book.author}</span> · {book.pages} pages</p>
                <p className="mt-5 max-w-2xl text-lg">{book.summary}</p>
                <ul className="mt-5 grid max-w-2xl gap-2 sm:grid-cols-2">
                  {book.hooks.map((h) => (
                    <li key={h} className="flex gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand" />{h}</li>
                  ))}
                </ul>

                {/* Offer */}
                <div className="mt-8 rounded-3xl bg-brand-deep p-6 text-white shadow-[var(--shadow-lift)] sm:p-8">
                  <p className="inline-flex rounded-full bg-marigold px-3 py-1 text-sm font-bold text-ink">{book.pdfOffer.note}</p>
                  <p className="mt-4 flex items-baseline gap-3">
                    <span className="font-display text-5xl font-semibold text-white">₹{book.pdfOffer.price}</span>
                    {book.pdfOffer.regularPrice && <span className="text-xl text-[#CFE3D3] line-through">₹{book.pdfOffer.regularPrice}</span>}
                    <span className="text-[#CFE3D3]">for the complete PDF</span>
                  </p>
                  <ul className="mt-4 space-y-1.5 text-[#E4F1E6]">
                    {["Instant PDF download after payment", "Read on phone, tablet or computer", "Matches the 2026-27 CBSE syllabus"].map((t) => (
                      <li key={t} className="flex gap-2"><CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-marigold" />{t}</li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    {owned.has(book.slug) ? (
                      <a href={downloadHref(book.slug)} className={buttonStyles({ variant: "warm", size: "lg" })}>
                        <Download aria-hidden="true" className="h-5 w-5" /> You own this: download PDF
                      </a>
                    ) : (
                      <Link href={`/books/${book.slug}/buy`} className={buttonStyles({ variant: "warm", size: "lg" })}>Buy now: get the PDF</Link>
                    )}
                  </div>
                </div>

                <h3 className="mt-10 text-2xl font-semibold">What&apos;s inside</h3>
                <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                  {book.features.map((f, j) => {
                    const Icon = featureIcons[j % featureIcons.length];
                    return (
                      <li key={f.title} className="rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)]">
                        <Icon aria-hidden="true" className="h-8 w-8 text-brand" />
                        <p className="mt-3 font-semibold">{f.title}</p>
                        <p className="mt-1 text-[0.9375rem] text-muted">{f.text}</p>
                      </li>
                    );
                  })}
                </ul>

                {book.courseSlug && (
                  <p className="mt-8 rounded-2xl bg-mint p-5 text-brand-deep">
                    The chapter notes and MCQ quizzes are free on the{" "}
                    <Link href={`/courses/${book.courseSlug}`} className="font-semibold underline underline-offset-4">course page</Link>. The book adds the written-answer question bank and sample papers.
                  </p>
                )}
              </div>
            </div>

            {/* Inline preview on large screens */}
            <section aria-label="Preview pages" className="mt-14 hidden lg:block">
              <h3 className="text-2xl font-semibold">Flip through the preview</h3>
              <iframe src={`${book.previewPdf}#view=FitH`} title={`Free preview of ${book.title}`} loading="lazy" className="mt-4 h-[80vh] w-full rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]" />
            </section>
          </article>
        ))}
      </Container>
    </div>
  );
}
