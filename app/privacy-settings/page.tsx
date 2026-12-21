import type { Metadata } from "next";
import Link from "next/link";
import AnalyticsPreferences from "@/components/AnalyticsPreferences";
import TrustPage from "@/components/TrustPage";

export const metadata: Metadata = {
  title: "Privacy Settings",
  description: "View and change your optional analytics settings on Breaking Books.",
  alternates: { canonical: "/privacy-settings" },
};

export default function PrivacySettingsPage() {
  return (
    <TrustPage eyebrow="Your choices" title="Privacy Settings">
      <section>
        <h2>Essential storage</h2>
        <p>Sign-in uses essential cookies. Your browser also remembers recently opened units and flashcards you know, on this device only.</p>
      </section>
      <section>
        <h2>Optional Vercel Web Analytics</h2>
        {process.env.NEXT_PUBLIC_WEB_ANALYTICS_ENABLED === "true" ? (
          <>
            <p>Allow aggregate visit measurement on the home and About pages. You can withdraw permission at any time by selecting Reject analytics.</p>
            <AnalyticsPreferences />
          </>
        ) : <p>Optional analytics is turned off for Breaking Books.</p>}
      </section>
      <section>
        <h2>Advertising</h2>
        <p>If ads are shown, visitors in regions that require it can review and change ad consent through Google&apos;s consent message. See our <Link href="/privacy">Privacy Policy</Link> for details.</p>
      </section>
    </TrustPage>
  );
}
