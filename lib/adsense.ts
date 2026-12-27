export const adsenseClient = "ca-pub-3263334715036325";
export const adsenseScriptUrl =
  `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`;

/**
 * Asks Google for non-personalised ads only (most visitors are under 18).
 * https://support.google.com/adsense/answer/9042142
 */
export const nonPersonalizedAdsCode =
  "(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;";

/** Pages where the site-wide AdSense script never loads, so nothing competes with our own book promotion. */
export function isAdFreePath(pathname: string) {
  // Next.js reports "/" as "/index" when it regenerates the cached home page.
  return pathname === "/" || pathname === "/index" || /^\/books(\/|$)/.test(pathname);
}

/**
 * Pages allowed to show the manual in-content slot (AdSlot): public lesson study pages only.
 * Auto ads from the site-wide script are controlled by isAdFreePath and the AdSense dashboard.
 */
export function isApprovedAdPath(pathname: string) {
  return /^\/courses\/[^/]+\/lessons\/[^/]+$/.test(pathname);
}

/**
 * The manual slot stays OFF unless all of these are set in Vercel (Production):
 *   NEXT_PUBLIC_ADSENSE_ENABLED=true
 *   NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true   (after turning on Google's consent message in AdSense → Privacy & messaging)
 *   NEXT_PUBLIC_ADSENSE_SLOT_NOTES=<numeric ad unit id>
 */
export const notesAdSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_NOTES ?? "";
export const adsConsentManaged = process.env.NEXT_PUBLIC_ADSENSE_CMP_ENABLED === "true";
