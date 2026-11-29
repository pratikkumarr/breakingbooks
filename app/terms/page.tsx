import type { Metadata } from "next";
import Link from "next/link";
import TrustPage, { trustLink } from "@/components/TrustPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using Breaking Books courses, lesson resources and accounts.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <TrustPage title="Terms of Use">
      <p className="text-sm">Last updated <time dateTime="2026-11-29">29 November 2026</time></p>
      <section>
        <h2>Learning resources</h2>
        <p>Breaking Books provides courses, videos and study resources for personal learning. Public resources can be viewed without creating an account. Course materials supplement classroom study and official syllabus and exam information. Read our <Link className={trustLink} href="/disclaimer">Educational Disclaimer</Link> for details.</p>
      </section>
      <section>
        <h2>Accounts and acceptable use</h2>
        <p>Use accurate information when registering and keep your sign-in details private. If you are under 18, ask a parent or guardian before creating an account. Do not impersonate someone, access another person’s account, send abusive messages, or interfere with the website or other learners. We may restrict or suspend access for misuse or to protect users and the service.</p>
      </section>
      <section>
        <h2>Intellectual property</h2>
        <p>Breaking Books and the respective rights holders retain their rights in site content and third-party material. You may use materials for personal study. Obtain permission before republishing, redistributing or reselling them unless the material’s license or applicable law permits it.</p>
      </section>
      <section>
        <h2>Third-party links and advertising</h2>
        <p>External services, including YouTube, have their own terms and privacy policies. If eligible pages carry advertising in the future, advertisers are responsible for their offers and claims. Review an advertiser’s terms before sharing information or making a purchase. See our <Link className={trustLink} href="/privacy">Privacy Policy</Link> for information about advertising and privacy choices.</p>
      </section>
      <section>
        <h2>Availability and limits</h2>
        <p>We aim to provide accurate, useful resources. Content and availability may change, and we cannot promise uninterrupted access, error-free materials or a particular exam outcome. These terms apply to use of the website and preserve any rights and remedies you have under applicable law.</p>
      </section>
      <section>
        <h2>Questions</h2>
        <p>Use the <Link className={trustLink} href="/contact">Contact page</Link> to ask about these terms or report a problem with a resource.</p>
      </section>
    </TrustPage>
  );
}
