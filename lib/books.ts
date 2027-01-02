import { legalName } from "@/lib/people";

/**
 * Books shown on /books. Sold online as a PDF only (no printed edition).
 * Each book is sold on its own page, /books/[slug] (Razorpay, see lib/razorpay.ts and app/books/actions.ts).
 *
 * Paid content rule: the full book PDF must never be placed in /public or in the
 * repository. It lives in the PRIVATE Supabase bucket "book-files" and is served by
 * /api/books/[slug]/download only after a server-side check of a paid order.
 * Only the free preview PDF lives in /public/books.
 */
export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  session: string;
  classLevel: string;
  subject: string;
  subjectCode: string;
  /** Short subject label for joint promos, e.g. "IT". */
  subjectShort: string;
  summary: string;
  /** Short product name used on promo cards, e.g. "Question Bank + Sample Papers with Notes". */
  shortName: string;
  /** Headline hook for students. Aspirational only: never promise a guaranteed score. */
  tagline: string;
  /** Small badge text above promos. */
  badge: string;
  /** Short punchy reasons to buy (3–4). */
  hooks: string[];
  features: { title: string; text: string }[];
  cover: { src: string; width: number; height: number };
  /** The same book with no background, for coloured panels (scripts/build_book_cutouts.py). */
  cutout: { src: string; width: number; height: number };
  /** Card colour in joint promos, chosen to match the cover. */
  tone: "lavender" | "mint";
  previewPdf: string;
  previewPages: string;
  pages: number;
  /** Digital PDF offer. */
  pdfOffer: { price: number; regularPrice: number | null; limit: number; note: string };
  /** Course on this site that the book matches. */
  courseSlug: string | null;
  /** Path of the full PDF inside the private "book-files" bucket. */
  pdfFile: string;
  /** File name buyers see when they download. */
  downloadName: string;
  /** Reserved for the paid online reader. */
  readerSlug: string | null;
};

export const books: Book[] = [
  {
    slug: "it-402-class-10-question-bank",
    title: "Class 10 Information Technology (Code 402)",
    subtitle: "Practice Question Bank with Revision Notes and Sample Papers",
    author: legalName,
    session: "2026-27",
    classLevel: "10",
    subject: "Information Technology",
    subjectCode: "402",
    subjectShort: "IT",
    summary:
      "Everything you need to revise CBSE Class 10 IT (402) in one place: crisp chapter notes, original practice questions with answers, and full-length sample papers with marking schemes.",
    shortName: "Question Bank + Sample Papers with Notes",
    tagline: "Aim for 100/100 in Class 10 IT (402)",
    badge: "Must-have for IT board exams",
    hooks: [
      "Every chapter revised in minutes with crisp notes",
      "750+ questions with answers in the board exam pattern",
      "5 full sample papers to practise like the real exam",
      "Last-minute revision that actually sticks",
    ],
    features: [
      { title: "Chapter-wise revision notes", text: "All 5 Employability Skills units and 15 subject chapters, in short exam-ready points and tables." },
      { title: "750+ practice questions", text: "MCQs, assertion-reason, short and long answers and case-based questions, all with answers." },
      { title: "5 sample papers", text: "Full-length papers in the 2026-27 pattern, with solutions and marking schemes." },
    ],
    cover: { src: "/books/it-402-class-10-cover.webp", width: 800, height: 800 },
    cutout: { src: "/books/it-402-class-10-cutout.webp", width: 585, height: 800 },
    tone: "lavender",
    previewPdf: "/books/it-402-class-10-preview.pdf",
    previewPages: "Cover, contents, exam pattern, the first chapter pages, two pages of Sample Paper 4 and two more sample pages",
    pages: 144,
    pdfOffer: { price: 49, regularPrice: 99, limit: 100, note: "Launch price for the first 100 buyers" },
    courseSlug: "it-402-class-10-2026-27",
    pdfFile: "it-402-class-10-2026-27.pdf",
    downloadName: "Breaking Books IT 402 Class 10 Question Bank (2026-27).pdf",
    readerSlug: null,
  },
  {
    slug: "ai-417-class-10-question-bank",
    title: "Class 10 Artificial Intelligence (Code 417)",
    subtitle: "Practice Question Bank with Revision Notes and Sample Papers",
    author: legalName,
    session: "2026-27",
    classLevel: "10",
    subject: "Artificial Intelligence",
    subjectCode: "417",
    subjectShort: "AI",
    summary:
      "Everything you need to revise the CBSE Class 10 AI (417) theory paper in one place: crisp chapter notes, original practice questions with answers, and full-length sample papers with marking schemes.",
    shortName: "Question Bank + Sample Papers with Notes",
    tagline: "Aim for 100/100 in Class 10 AI (417)",
    badge: "Must-have for AI board exams",
    hooks: [
      "Every theory chapter revised in minutes with crisp notes",
      "740+ questions with answers in the board exam pattern",
      "5 full sample papers to practise like the real exam",
      "Solved numericals on perceptrons, precision, recall and more",
    ],
    features: [
      { title: "Chapter-wise revision notes", text: "All 5 Employability Skills units and 11 subject chapters covering the theory syllabus, in short exam-ready points and tables." },
      { title: "740+ practice questions", text: "MCQs, assertion-reason, short and long answers and case-based questions, all with answers." },
      { title: "5 sample papers", text: "Full-length papers in the 2026-27 pattern, with solutions and marking schemes." },
    ],
    cover: { src: "/books/ai-417-class-10-cover.webp", width: 800, height: 800 },
    cutout: { src: "/books/ai-417-class-10-cutout.webp", width: 523, height: 800 },
    tone: "mint",
    previewPdf: "/books/ai-417-class-10-preview.pdf",
    previewPages: "Cover, contents, exam pattern, the first chapter pages, five more pages of notes and questions, a page of Sample Paper 5 and a solutions page",
    pages: 158,
    pdfOffer: { price: 49, regularPrice: 99, limit: 100, note: "Launch price for the first 100 buyers" },
    courseSlug: "ai-417-class-10-2026-27",
    pdfFile: "ai-417-class-10-2026-27.pdf",
    downloadName: "Breaking Books AI 417 Class 10 Question Bank (2026-27).pdf",
    readerSlug: null,
  },
];

export function getBook(slug: string) {
  return books.find((b) => b.slug === slug) ?? null;
}

/** Find a book that matches a course, for "Get the book" panels. */
export function bookForCourse(courseSlug: string | null | undefined) {
  if (!courseSlug) return null;
  return books.find((b) => b.courseSlug === courseSlug) ?? null;
}
