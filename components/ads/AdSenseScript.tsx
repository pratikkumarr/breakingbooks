"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { adsenseScriptUrl, isAdFreePath } from "@/lib/adsense";

const scriptLoaded = () => document.querySelector(`script[src="${adsenseScriptUrl}"]`) !== null;

/**
 * Loads Google AdSense on every page except the ad-free ones (home and book pages).
 * A loaded script survives in-app navigation, so links from a page with ads to an
 * ad-free page do a normal full page load. Never reload from an effect here: that
 * caused an endless reload loop. The back button and redirects rely on the page
 * exclusions in the AdSense dashboard.
 */
export function AdSenseScript() {
  const adFree = isAdFreePath(usePathname());

  // Link clicks: let the browser follow the link itself instead of the Next.js router.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== window.location.origin || !isAdFreePath(link.pathname)) return;
      if (!isAdFreePath(window.location.pathname) && scriptLoaded()) event.stopPropagation();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return adFree ? null : <script async src={adsenseScriptUrl} crossOrigin="anonymous" />;
}
