export const adsenseClient = "ca-pub-3263334715036325";
export const adsenseScriptUrl =
  `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`;

/**
 * Pages allowed to show ads: public lesson study pages (notes content) only.
 * Never auth, dashboard, admin, quiz or flashcard pages.
 */
export function isApprovedAdPath(pathname: string) {
  return /^\/courses\/[^/]+\/lessons\/[^/]+$/.test(pathname);
}

/**
 * Ads stay OFF unless all of these are set in Vercel (Production):
 *   NEXT_PUBLIC_ADSENSE_ENABLED=true
 *   NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true   (after turning on Google's consent message in AdSense → Privacy & messaging)
 *   NEXT_PUBLIC_ADSENSE_SLOT_NOTES=<numeric ad unit id>
 */
export const notesAdSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_NOTES ?? "";
export const adsConsentManaged = process.env.NEXT_PUBLIC_ADSENSE_CMP_ENABLED === "true";
