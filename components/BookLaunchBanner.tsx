import Image from "next/image";
import {
  type BannerPlacement,
  type BookCampaignConfig,
  type CourseClassification,
  getActiveCampaignUrl,
  itBookCampaign,
  shouldRenderBookBanner,
} from "@/lib/campaigns";

const PLACEMENT_MAX_WIDTH: Record<BannerPlacement, string> = {
  homepage: "max-w-3xl",
  coursePages: "max-w-2xl",
  lessonPages: "max-w-xl",
};

const PLACEMENT_SIZES: Record<BannerPlacement, string> = {
  homepage: "(max-width: 768px) calc(100vw - 2rem), 768px",
  coursePages: "(max-width: 704px) calc(100vw - 2rem), 672px",
  lessonPages: "(max-width: 608px) calc(100vw - 2rem), 576px",
};

interface BookLaunchBannerProps {
  placement: BannerPlacement;
  course?: CourseClassification | null;
  campaign?: BookCampaignConfig;
  className?: string;
}

/**
 * Centralised, reusable promotional banner for the Class 10 IT (402) book launch.
 * Renders only when the campaign, placement, and (where applicable) course metadata are eligible.
 */
export function BookLaunchBanner({
  placement,
  course,
  campaign = itBookCampaign,
  className = "",
}: BookLaunchBannerProps) {
  if (!shouldRenderBookBanner(placement, course, campaign)) {
    return null;
  }

  const activeUrl = getActiveCampaignUrl(campaign);
  const isHomepage = placement === "homepage";
  const altText = `${campaign.title} (${campaign.academicSession}) — ${
    activeUrl ? "Available on Amazon" : "Coming Soon on Amazon"
  }`;

  const bannerImage = (
    <Image
      src={campaign.image}
      alt={altText}
      width={campaign.imageWidth}
      height={campaign.imageHeight}
      priority={isHomepage}
      sizes={PLACEMENT_SIZES[placement]}
      quality={90}
      className="w-full h-auto block"
    />
  );

  return (
    <aside
      aria-label={`${campaign.title} (${campaign.academicSession})`}
      className={`w-full ${className}`.trim()}
    >
      <div className={`w-full mx-auto ${PLACEMENT_MAX_WIDTH[placement]}`}>
        {activeUrl ? (
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${campaign.title} (${campaign.academicSession}) — View on Amazon (opens in a new tab)`}
            className="block w-full overflow-hidden rounded-xl border border-border bg-surface cursor-pointer transition-all duration-200 hover:border-accent hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {bannerImage}
          </a>
        ) : (
          <div className="w-full overflow-hidden rounded-xl border border-border bg-surface">
            {bannerImage}
          </div>
        )}
      </div>
    </aside>
  );
}
