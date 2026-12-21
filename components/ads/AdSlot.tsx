import AdSense from "./AdSense";
import { adsConsentManaged, notesAdSlot } from "@/lib/adsense";

/** In-content ad for lesson notes. Renders nothing unless ads are fully configured (see lib/adsense.ts). */
export function AdSlot({ pathname }: { pathname: string }) {
  if (!notesAdSlot) return null;
  return (
    <AdSense
      pathname={pathname}
      slotId={notesAdSlot}
      ageTreatment="teen"
      advertisingConsent={adsConsentManaged}
      visitorEligible={adsConsentManaged}
    />
  );
}
