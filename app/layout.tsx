import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import NextTopLoader from "nextjs-toploader";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LoginToastHandler } from "@/components/LoginToastHandler";
import OptionalAnalytics from "@/components/OptionalAnalytics";
import { adsenseClient } from "@/lib/adsense";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: "%s | Breaking Books",
    default: "Breaking Books",
  },
  description: "Master CBSE IT (Code 402) and Computer Science for Classes 9-12 with our free, high-quality lessons.",
  icons: {
    icon: "/Logo.png",
    apple: "/Logo.png",
  },
  other: { "google-adsense-account": adsenseClient },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Breaking Books",
  url: siteUrl,
  logo: `${siteUrl}/Logo.png`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
          }}
        />
        <NextTopLoader color="var(--accent)" height={2} showSpinner={false} />
        <Suspense fallback={null}>
          <LoginToastHandler />
        </Suspense>
        <Navbar />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
        {process.env.NEXT_PUBLIC_WEB_ANALYTICS_ENABLED === "true" && <OptionalAnalytics />}
      </body>
    </html>
  );
}
