import type { Metadata } from "next";
import Link from "next/link";
import TrustPage, { trustLink } from "@/components/TrustPage";

export const metadata: Metadata = {
  title: "Educational Disclaimer",
  description: "How to use Breaking Books materials alongside official CBSE resources.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <TrustPage title="Educational Disclaimer">
      <section>
        <h2>Independent learning materials</h2>
        <p>Breaking Books operates independently of CBSE, schools and government organizations. References to CBSE subjects and course codes identify the topics our materials cover.</p>
      </section>
      <section>
        <h2>Syllabus and exams</h2>
        <p>Use our videos and study materials alongside instruction from your school. Check CBSE and school notices for the current syllabus, exam dates, assessment rules and official guidance. The use of any resource does not guarantee a particular mark or result.</p>
      </section>
      <section>
        <h2>Corrections and resources</h2>
        <p>Third-party resources have their own terms and may change over time. Please <Link href="/contact" className={trustLink}>contact us</Link> if something is inaccurate, a link is broken, or you have a question about material on the site.</p>
      </section>
    </TrustPage>
  );
}
