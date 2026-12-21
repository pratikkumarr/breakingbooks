import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { legalName } from "@/lib/people";

export const metadata: Metadata = {
  title: "Educational Disclaimer",
  description: "How to use Breaking Books materials alongside official CBSE resources.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <TrustPage eyebrow="Legal" title="Educational Disclaimer">
      <section>
        <h2>Independent learning materials</h2>
        <p>Breaking Books is run by {legalName} and operates independently of CBSE, NCERT, schools and government organisations. References to CBSE subjects and course codes identify the topics our materials cover. Our notes and questions are original practice material, not official papers.</p>
      </section>
      <section>
        <h2>Syllabus and exams</h2>
        <p>Use our videos, notes and quizzes alongside instruction from your school. Check CBSE and school notices for the current syllabus, exam dates, assessment rules and official guidance. Using any resource does not guarantee a particular mark or result.</p>
      </section>
      <section>
        <h2>Corrections and resources</h2>
        <p>Third-party resources have their own terms and may change over time. Please <Link href="/contact">contact us</Link> if something is inaccurate, a link is broken, or you have a question about material on the site.</p>
      </section>
    </TrustPage>
  );
}
