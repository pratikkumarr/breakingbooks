"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { adsenseScriptUrl, isAdFreePath } from "@/lib/adsense";

const scriptLoaded = () => document.querySelector(`script[src="${adsenseScriptUrl}"]`) !== null;

/**
 * Loads Google AdSense on every page except the ad-free ones (home and book pages).
 * A loaded script survives in-app navigation, so entering an ad-free page from a
 * page with ads does a full page load to leave the script behind.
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

  // Back button and redirects: these can't be intercepted, so reload once on arrival.
  useEffect(() => {
    if (adFree && scriptLoaded()) window.location.reload();
  }, [adFree]);

  return adFree ? null : <script async src={adsenseScriptUrl} crossOrigin="anonymous" />;
}
