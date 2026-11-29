import type { Metadata } from "next";
import Link from "next/link";
import TrustPage, { trustLink } from "@/components/TrustPage";
import { supportEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Breaking Books handles account data, lesson progress, storage, analytics and advertising.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <TrustPage title="Privacy Policy">
      <p className="text-sm">Last updated <time dateTime="2026-11-29">29 November 2026</time></p>
      <section>
        <h2>Who we are and what this policy covers</h2>
        <p>Breaking Books is an independent educational website for students. This policy covers visits to breakingbooks.in, accounts, learning progress and support requests. You can browse public courses and lessons without an account. Use an account to enroll and save your progress.</p>
      </section>
      <section>
        <h2>Information we collect and why</h2>
        <p>When you register by email, you provide a name, email address, class level and password. Supabase Auth handles credentials, verification, sessions and password recovery. If you sign in with Google, Google and Supabase exchange information such as your email address and profile information to create or recognize your account.</p>
        <p>We store profiles, enrollments and completed lessons so you can return to your courses and see your progress. If you use the contact form, we store your name, account email, account ID and message to respond. If you email us, we receive your email address and the information you include. Please leave out passwords, identification documents and other sensitive information.</p>
        <p>Hosting and authentication providers may process request and security information, such as IP addresses, browser details and logs, to deliver the site, diagnose errors and prevent abuse.</p>
      </section>
      <section>
        <h2>Service providers and external links</h2>
        <p>Vercel hosts the website. Supabase provides authentication, the database and file storage. We use Resend to deliver contact-form notifications to our support inbox. Google provides optional sign-in and hosts videos on YouTube. When you follow an external link, that provider handles your visit under its own privacy policy.</p>
        <p>We share data with providers as needed for these services and may disclose information when required by law. Student names, email addresses, class levels and learning progress are kept out of our advertising integration.</p>
      </section>
      <section>
        <h2>Essential storage and optional analytics</h2>
        <p>Supabase uses essential cookies to keep you signed in and complete authentication. We use browser local storage to remember any analytics choice you make. Blocking essential cookies may prevent you from signing in.</p>
        <p>Optional Vercel Web Analytics is off by default. If we make it available and you allow it, it measures visits to the home and About pages without analytics cookies. Vercel may process page, referrer, approximate location, browser and device information for aggregate reporting.</p>
        <p>Open <Link href="/privacy-settings" className={trustLink}>Privacy Settings</Link> to see what is available and change your choice for this browser. Declining optional analytics leaves sign-in and learning resources available.</p>
      </section>
      <section>
        <h2>Google AdSense and advertising choices</h2>
        <p>We use Google AdSense verification to show that we control this domain. Ad serving is currently off. If we introduce ads on eligible pages, Google and approved advertising partners may receive information from a visit, such as an IP address, device or browser details, page information and ad interactions. They may use cookies or similar storage to deliver and measure ads, limit repeat impressions, prevent fraud and, where permitted, personalize ads. Non-personalized ads can still use cookies or similar storage.</p>
        <p>We will keep ads off where we cannot establish eligibility or obtain the required permissions. We will use a Google-certified consent management platform for applicable Google ads consent and provide a way to review or withdraw choices. Personalized advertising, remarketing and behavioral advertising are excluded for known minors.</p>
        <p>See <a className={trustLink} href="https://policies.google.com/technologies/ads">Google’s advertising technology guide</a>, <a className={trustLink} href="https://policies.google.com/technologies/partner-sites">how Google uses data from partner sites</a> and <a className={trustLink} href="https://policies.google.com/privacy">Google’s Privacy Policy</a>. Manage Google ad personalization in <a className={trustLink} href="https://myadcenter.google.com/">My Ad Center</a> and manage site storage in your browser.</p>
      </section>
      <section>
        <h2>Children and teenagers</h2>
        <p>Students under 18 are part of our audience. You can study using public resources without sharing account details. If you are under 18, ask a parent or guardian before creating an account or sending us personal information. A parent or guardian can contact us to ask about a child’s information or request its deletion.</p>
      </section>
      <section>
        <h2>Retention, deletion and security</h2>
        <p>We use account and progress data to provide account features and keep contact information as needed to handle the request. Some records may be retained as needed for security, legal obligations or disputes. For account deletion or removal of associated personal data, email us from your account address if you can. We may ask for information to verify the request.</p>
        <p>We use HTTPS and require authentication for private account and administrative functions. Keep your password private and contact us if you suspect unauthorized use of your account.</p>
      </section>
      <section>
        <h2>International visitors and privacy rights</h2>
        <p>Our providers may process information outside your country. Depending on where you live and the laws that apply, you may be able to request access, correction or deletion, object to or restrict certain processing, withdraw consent, or contact your privacy regulator. Use the contact details below to make a request.</p>
      </section>
      <section>
        <h2>Policy changes and contact</h2>
        <p>We will update this page and the date above when our practices change. Contact us with privacy questions or requests at <a className={trustLink} href={"mailto:" + supportEmail}>{supportEmail}</a> or visit our <Link href="/contact" className={trustLink}>Contact page</Link>.</p>
      </section>
    </TrustPage>
  );
}
