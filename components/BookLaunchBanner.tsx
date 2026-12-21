import Image from "next/image";
import { type BannerPlacement, type CourseClassification, getActiveCampaignUrl, itBookCampaign, shouldRenderBookBanner } from "@/lib/campaigns";

/** Campaign artwork for the IT 402 book. Shown only where lib/campaigns.ts allows. */
export function BookLaunchBanner({ placement, course, className = "" }: { placement: BannerPlacement; course?: CourseClassification | null; className?: string }) {
  if (!shouldRenderBookBanner(placement, course)) return null;
  const c = itBookCampaign;
  const url = getActiveCampaignUrl(c);
  const img = (
    <Image
      src={c.image}
      alt={`${c.title} (${c.academicSession}) — ${url ? "Available on Amazon" : "Coming soon on Amazon"}`}
      width={c.imageWidth}
      height={c.imageHeight}
      unoptimized
      sizes="(max-width: 768px) 100vw, 360px"
      className="block h-auto w-full"
    />
  );
  return (
    <aside aria-label={`${c.title} (${c.academicSession})`} className={className}>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-lift)]">
          {img}<span className="sr-only"> (opens Amazon in a new tab)</span>
        </a>
      ) : (
        <div className="overflow-hidden rounded-2xl shadow-[var(--shadow-card)]">{img}</div>
      )}
    </aside>
  );
}
