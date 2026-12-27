import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Fraunces } from "next/font/google";
import { Suspense } from "react";
import NextTopLoader from "nextjs-toploader";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ToastFromQuery } from "@/components/layout/ToastFromQuery";
import OptionalAnalytics from "@/components/OptionalAnalytics";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { adsenseClient, nonPersonalizedAdsCode } from "@/lib/adsense";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display-face",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  // Next.js has no metric data for this font; skip the generated fallback.
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { template: "%s | Breaking Books", default: "Breaking Books: free CBSE IT and AI notes, videos and quizzes" },
  description:
    "Free CBSE notes, video lessons and practice quizzes for Information Technology (402), Artificial Intelligence (417, 843) and computer subjects, Classes 9 to 12.",
  icons: { icon: [{ url: "/icon-192.webp", type: "image/webp", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
  openGraph: { images: ["/share-image.png"] },
  other: { "google-adsense-account": adsenseClient },
};

export const viewport: Viewport = {
  themeColor: "#FBF6EC",
};

const organization = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "Breaking Books",
  url: siteUrl,
  logo: `${siteUrl}/logo-512.webp`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full`}>
      <head>
        <AdSenseScript />
      </head>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        {/* On every page, even ad-free ones: inline scripts do not run on in-app navigation.
            In the body because Google inserts scripts into the head, which breaks hydration there. */}
        <script dangerouslySetInnerHTML={{ __html: nonPersonalizedAdsCode }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[200] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:font-semibold focus:text-on-brand"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
        />
        <NextTopLoader color="#F5B83D" height={3} showSpinner={false} />
        <Suspense fallback={null}>
          <ToastFromQuery />
        </Suspense>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        {process.env.NEXT_PUBLIC_WEB_ANALYTICS_ENABLED === "true" && <OptionalAnalytics />}
      </body>
    </html>
  );
}
