"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { readAnalyticsChoice, useAnalyticsChoice } from "@/lib/privacy-preferences";

function isAnalyticsPage(pathname: string) {
  return pathname === "/" || pathname === "/about";
}

function filterEvent(event: BeforeSendEvent) {
  const { origin, pathname, search, hash } = window.location;
  if (readAnalyticsChoice() !== "allow" || !isAnalyticsPage(pathname) || search || hash) return null;

  const url = new URL(event.url, origin);
  if (url.origin !== origin || url.pathname !== pathname || url.search || url.hash) return null;

  if (document.referrer) {
    const referrer = new URL(document.referrer);
    if (referrer.search || referrer.hash ||
        (referrer.origin === origin && !isAnalyticsPage(referrer.pathname))) return null;
  }

  return event;
}

export default function OptionalAnalytics() {
  const choice = useAnalyticsChoice();
  const pathname = usePathname();
  if (choice !== "allow" || !isAnalyticsPage(pathname)) return null;

  return <Analytics beforeSend={filterEvent} />;
}
