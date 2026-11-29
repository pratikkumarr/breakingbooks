import type { Metadata } from "next";
import Link from "next/link";
import AnalyticsPreferences from "@/components/AnalyticsPreferences";
import TrustPage, { trustLink } from "@/components/TrustPage";

export const metadata: Metadata = {
  title: "Privacy Settings",
  description: "View and change your optional analytics settings on Breaking Books.",
  alternates: { canonical: "/privacy-settings" },
};

export default function PrivacySettingsPage() {
  return (
    <TrustPage title="Privacy Settings">
      <section>
        <h2>Essential storage</h2>
        <p>Sign-in and account features use essential cookies. Your browser stores any choice you make on this page.</p>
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
        <p>Website advertising is currently off. See our <Link className={trustLink} href="/privacy">Privacy Policy</Link> for information about providers and choices.</p>
      </section>
    </TrustPage>
  );
}
