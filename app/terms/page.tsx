import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { legalName } from "@/lib/people";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using Breaking Books notes, lessons, quizzes, books and accounts.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <TrustPage eyebrow="Legal" title="Terms of Use" updated={{ iso: "2026-12-21", label: "21 December 2026" }}>
      <section>
        <h2>Who runs Breaking Books</h2>
        <p>Breaking Books (breakingbooks.in) is run by {legalName}. These terms apply to your use of the website, its notes, lessons, quizzes, books and accounts.</p>
      </section>
      <section>
        <h2>Learning resources</h2>
        <p>Breaking Books provides notes, videos, quizzes and study resources for personal learning. Public resources can be used without creating an account. They supplement classroom study and official syllabus and exam information. Read our <Link href="/disclaimer">Educational Disclaimer</Link> for details.</p>
      </section>
      <section>
        <h2>Accounts and acceptable use</h2>
        <p>Use accurate information when registering and keep your sign-in details private. If you are under 18, ask a parent or guardian before creating an account. Do not impersonate someone, access another person&apos;s account, send abusive messages, copy content in bulk using automated tools, or interfere with the website or other learners. We may restrict or suspend access for misuse or to protect users and the service.</p>
      </section>
      <section>
        <h2>Intellectual property</h2>
        <p>{legalName} (Breaking Books) and the respective rights holders retain all rights in the notes, questions, videos, books and other site content. You may use the materials for your own study. Do not republish, redistribute, share or resell them, including the free preview and any purchased PDF, without written permission, unless the material&apos;s licence or applicable law allows it.</p>
      </section>
      <section>
        <h2>Books and digital purchases</h2>
        <p>Prices and offers for books and PDFs are shown on the <Link href="/books">Books page</Link> and may change. Launch offers apply only while stated. Purchased PDFs are for the buyer&apos;s personal use and are linked to the buyer&apos;s account. Payments are processed by Razorpay. Delivery, cancellation and refunds are covered by our <Link href="/refunds">Refund, Cancellation and Delivery Policy</Link>.</p>
      </section>
      <section>
        <h2>Third-party links and advertising</h2>
        <p>External services, including YouTube, have their own terms and privacy policies. If pages carry advertising, advertisers are responsible for their offers and claims. Review an advertiser&apos;s terms before sharing information or making a purchase. See our <Link href="/privacy">Privacy Policy</Link> for advertising and privacy choices.</p>
      </section>
      <section>
        <h2>Availability and limits</h2>
        <p>We aim to provide accurate, useful resources. Content and availability may change, and we cannot promise uninterrupted access, error-free materials or a particular exam outcome. These terms preserve any rights and remedies you have under applicable law.</p>
      </section>
      <section>
        <h2>Questions</h2>
        <p>Use the <Link href="/contact">Contact page</Link> to ask about these terms or report a problem with a resource.</p>
      </section>
    </TrustPage>
  );
}
