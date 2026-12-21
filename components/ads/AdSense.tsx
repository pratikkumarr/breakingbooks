"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adsenseClient, adsenseScriptUrl, isApprovedAdPath } from "@/lib/adsense";

type Placement = {
  pathname: string;
  slotId: string;
  ageTreatment: "child" | "teen" | "adult";
};

type AdSenseProps = Placement & {
  // Only supply true from the approved CMP integration for the current visitor.
  advertisingConsent: boolean;
  // Must be determined by the approved audience and regional policy.
  visitorEligible: boolean;
};

export default function AdSense({
  advertisingConsent,
  visitorEligible,
  ...placement
}: AdSenseProps) {
  const currentPath = usePathname();
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" ||
    process.env.NEXT_PUBLIC_ADSENSE_ENABLED !== "true" ||
    !isApprovedAdPath(placement.pathname) ||
    currentPath !== placement.pathname ||
    !/^[0-9]+$/.test(placement.slotId) ||
    !advertisingConsent ||
    !visitorEligible
  ) {
    return null;
  }

  return <AdUnit key={`${placement.pathname}:${placement.slotId}`} {...placement} />;
}

const ageTreatmentTag = { child: 1, teen: 2, adult: 0 } as const;

function AdUnit({ pathname, slotId, ageTreatment }: Placement) {
  const ref = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (
      !ready || !element || failed || requested.current ||
      window.location.pathname !== pathname || element.getBoundingClientRect().width === 0
    ) return;

    requested.current = true;
    const google = window as Window & { adsbygoogle?: { push: (request: Record<string, never>) => unknown } };
    try {
      // Start only after the script loads. A blocked script must not queue requests.
      if (typeof google.adsbygoogle?.push !== "function") {
        setFailed(true);
        return;
      }
      google.adsbygoogle.push({});
    } catch {
      setFailed(true);
    }
  }, [failed, pathname, ready]);

  return (
    <>
      <Script
        id="breaking-books-adsense"
        src={adsenseScriptUrl}
        strategy="afterInteractive"
        crossOrigin="anonymous"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div className="my-10 min-h-[250px] w-full">
        <p className="mb-1 text-center text-xs uppercase tracking-[0.14em] text-muted">Advertisement</p>
        {!failed && (
          <ins
            ref={ref}
            aria-label="Advertisement"
            className="adsbygoogle block data-[ad-status=unfilled]:invisible"
            data-ad-client={adsenseClient}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
            data-tag-for-age-treatment={ageTreatmentTag[ageTreatment]}
          />
        )}
      </div>
    </>
  );
}
