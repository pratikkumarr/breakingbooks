import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { supportEmail } from "@/lib/site";
import { legalName } from "@/lib/people";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Breaking Books handles account data, learning progress, quiz scores, storage, analytics and advertising.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <TrustPage eyebrow="Legal" title="Privacy Policy" updated={{ iso: "2026-12-27", label: "27 December 2026" }}>
      <section>
        <h2>Who we are and what this policy covers</h2>
        <p>Breaking Books is an independent educational website for students, run by {legalName}. This policy covers visits to breakingbooks.in, accounts, learning progress, quiz scores and support requests. You can read notes, watch lessons and take quizzes without an account. Use an account to enrol, save your progress and keep your quiz scores.</p>
      </section>
      <section>
        <h2>Information we collect and why</h2>
        <p>When you register by email, you provide a name, email address, class level and password. Supabase Auth handles credentials, verification, sessions and password recovery. If you sign in with Google, Google and Supabase exchange information such as your email address and profile information to create or recognise your account.</p>
        <p>For signed-in students we store your profile, the courses you enrol in, the units you mark complete and your quiz results (score, number of questions, unit and date), so you can see your progress on your dashboard. If you use the contact form, we store your name, account email, account ID and message to respond. If you email us, we receive your email address and the information you include. Please leave out passwords, identification documents and other sensitive information.</p>
        <p>Hosting and authentication providers may process request and security information, such as IP addresses, browser details and logs, to deliver the site, diagnose errors and prevent abuse.</p>
      </section>
      <section>
        <h2>Service providers and external links</h2>
        <p>Vercel hosts the website. Supabase provides authentication, the database and file storage. We use Resend to deliver contact-form notifications to our support inbox. Google provides optional sign-in and hosts videos on YouTube. When you follow an external link, that provider handles your visit under its own privacy policy.</p>
        <p>We share data with providers as needed for these services and may disclose information when required by law. We do not send student names, email addresses, class levels, learning progress or quiz scores to advertising partners.</p>
      </section>
      <section>
        <h2>Storage in your browser</h2>
        <p>Supabase uses essential cookies to keep you signed in. We also use your browser&apos;s local storage, which stays on your device, to remember the last units you opened (for the &ldquo;Continue where you left off&rdquo; card), the flashcards you marked as known and any analytics choice you make. You can clear this at any time in your browser settings.</p>
        <p>Optional Vercel Web Analytics is off by default. If we make it available and you allow it, it measures visits to the home and About pages without analytics cookies. Open <Link href="/privacy-settings">Privacy Settings</Link> to see what is available and change your choice for this browser.</p>
      </section>
      <section>
        <h2>Google AdSense and advertising choices</h2>
        <p>We use Google AdSense to show ads. Its code loads on every page except the home page and our book pages, so ads may appear on course, lesson, quiz, sign-in, dashboard and account pages. Google and approved advertising partners may receive information from a visit, such as an IP address, device or browser details, page information and ad interactions, and may use cookies or similar storage to deliver and measure ads, limit repeat impressions and prevent fraud.</p>
        <p>Visitors in regions that require consent will see Google&apos;s certified consent message before ads use personal data, and can change their choice later. We ask Google to show only non-personalised ads to every visitor, whatever their age. These ads are not based on your past browsing or interests, but Google may still use cookies or similar storage for the purposes above.</p>
        <p>See <a href="https://policies.google.com/technologies/ads">Google&apos;s advertising technology guide</a>, <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from partner sites</a> and <a href="https://policies.google.com/privacy">Google&apos;s Privacy Policy</a>. Manage Google ad personalisation in <a href="https://myadcenter.google.com/">My Ad Center</a>.</p>
      </section>
      <section>
        <h2>Children and teenagers</h2>
        <p>Students under 18 are part of our audience. You can study using public notes, lessons and quizzes without sharing account details. If you are under 18, ask a parent or guardian before creating an account or sending us personal information. A parent or guardian can contact us to ask about a child&apos;s information or request its deletion.</p>
      </section>
      <section>
        <h2>Retention, deletion and security</h2>
        <p>We keep account, progress and quiz data while your account is active, and contact information as long as needed to handle the request. Some records may be retained as needed for security, legal obligations or disputes. For account deletion or removal of associated personal data, email us from your account address if you can. We may ask for information to verify the request.</p>
        <p>We use HTTPS and require authentication for private account and administrative functions. Keep your password private and contact us if you suspect unauthorised use of your account.</p>
      </section>
      <section>
        <h2>International visitors and privacy rights</h2>
        <p>Our providers may process information outside your country. Depending on where you live and the laws that apply, you may be able to request access, correction or deletion, object to or restrict certain processing, withdraw consent, or contact your privacy regulator. Use the contact details below to make a request.</p>
      </section>
      <section>
        <h2>Policy changes and contact</h2>
        <p>We will update this page and the date above when our practices change. Contact us with privacy questions or requests at <a href={"mailto:" + supportEmail}>{supportEmail}</a> or visit our <Link href="/contact">Contact page</Link>.</p>
      </section>
    </TrustPage>
  );
}
