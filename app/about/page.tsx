import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { youtubeChannel } from "@/lib/site";
import { legalName, teacherName } from "@/lib/people";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Breaking Books, an independent learning site for CBSE students in Classes 9 to 12, created by Pratik Kumar (Pratik Attri on YouTube).",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <TrustPage eyebrow="About" title="About Breaking Books" lead="Free, clear study material for CBSE computer subjects, made by a teacher for students in Classes 9 to 12.">
      <p>
        Breaking Books is an independent educational platform created by {legalName}, known to students as {teacherName} on YouTube. It helps CBSE students with Information Technology (402 and 802), Artificial Intelligence (417 and 843), Informatics Practices and Computer Science.
      </p>
      <h2>Meet your teacher</h2>
      {/* PLACEHOLDER: add a short bio (teaching background, years teaching, anything you want students and parents to know). */}
      <p>
        On the <a href={youtubeChannel} target="_blank" rel="noopener noreferrer">Breaking Books YouTube channel<span className="sr-only"> (opens in a new tab)</span></a>, {teacherName} explains each unit in focused, exam-ready lessons. On this website, the same units come with written revision notes, flashcards and practice quizzes.
      </p>
      <h2>How to study with Breaking Books</h2>
      <ul>
        <li>Pick your class and course, then open a unit.</li>
        <li>Watch the video lesson, then read the unit&apos;s notes.</li>
        <li>Revise key terms with flashcards and test yourself with the quiz.</li>
        <li>Retry the questions you missed until you get them all right.</li>
      </ul>
      <p>Everything is free to use without an account. A free account lets you enrol in courses, mark units complete and save your quiz scores.</p>
      <h2>For parents and teachers</h2>
      <p>
        Our notes and questions follow the current CBSE syllabus and are meant to be used alongside school teaching. Read our <Link href="/disclaimer">educational disclaimer</Link> and <Link href="/privacy">privacy policy</Link> to see how the site works and what an account stores.
      </p>
      <h2>Books</h2>
      <p>{legalName} also writes question banks with sample papers and notes for CBSE students. See them, and read a free preview, on the <Link href="/books">Books page</Link>.</p>
      <h2>Get in touch</h2>
      <p><Link href="/contact">Contact us</Link> to report an error, suggest a topic or ask a question.</p>
    </TrustPage>
  );
}
