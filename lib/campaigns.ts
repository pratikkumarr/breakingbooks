export type CampaignStatus = "coming-soon" | "available";

export type BannerPlacement = "homepage" | "coursePages" | "lessonPages";

export interface CourseClassification {
  class_level?: string | number | null;
  subject?: string | null;
}

export interface BookCampaignConfig {
  enabled: boolean;
  image: string;
  imageWidth: number;
  imageHeight: number;
  title: string;
  academicSession: string;
  targetClass: number;
  targetSubject: string;
  targetSubjectCode: string;
  status: CampaignStatus;
  amazonUrl: string | null;
  placements: Record<BannerPlacement, boolean>;
}

/**
 * Centralised configuration for the CBSE Class 10 IT (402) book launch campaign.
 *
 * To update the campaign:
 * - Disable everywhere: set `enabled: false`
 * - Toggle a placement: set `placements.homepage | coursePages | lessonPages`
 * - Swap the banner artwork: update `image` (and `imageWidth` / `imageHeight` if dimensions change)
 * - Launch on Amazon: set `status: "available"` and `amazonUrl: "https://www.amazon.in/dp/..."`
 */
export const itBookCampaign: BookCampaignConfig = {
  // Off: the banner artwork advertises the Amazon printed edition, which is no longer sold.
  enabled: false,
  image: "/it-book-banner.webp",
  imageWidth: 1672,
  imageHeight: 941,
  title: "CBSE Class 10 Information Technology (402) Question Bank + Sample Papers",
  academicSession: "2026–27",
  targetClass: 10,
  targetSubject: "Information Technology",
  targetSubjectCode: "402",
  status: "coming-soon",
  amazonUrl: null,
  placements: {
    // The rebuilt home page has its own book section, so the banner is not repeated there.
    homepage: false,
    coursePages: true,
    lessonPages: true,
  },
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Parse `courses.class_level` (stored as text like "10" or "Class 10") into an integer.
 */
export function normalizeClassLevel(value: string | number | null | undefined): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : null;
  }
  if (typeof value !== "string") return null;

  const match = value.trim().match(/^(?:class\s*)?(\d{1,2})(?:st|nd|rd|th)?$/i);
  return match ? Number(match[1]) : null;
}

/**
 * Match `courses.subject` against the campaign's target subject and code.
 *
 * The Supabase `courses` table does not have a dedicated `subject_code` column:
 * existing records store abbreviations such as `"IT"` and `"AI"` in `courses.subject`.
 * This matcher handles both short codes (`"IT"`, `"IT 402"`, `"402"`) and full names
 * (`"Information Technology"`, `"Information Technology (402)"`) while rejecting
 * unrelated subjects or conflicting subject codes (e.g., `417`, `802`, `843`).
 */
export function isSubjectMatch(
  subject: string | null | undefined,
  campaign: BookCampaignConfig = itBookCampaign,
): boolean {
  const raw = (subject ?? "").trim().toLowerCase();
  if (!raw) return false;

  const normalized = raw.replace(/[()[\]_-]+/g, " ").replace(/\s+/g, " ").trim();
  const targetSubject = campaign.targetSubject.trim().toLowerCase();
  const targetCode = campaign.targetSubjectCode.trim().toLowerCase();

  const threeDigitCodes = normalized.match(/\b\d{3}\b/g) ?? [];
  if (threeDigitCodes.some((code) => code !== targetCode)) {
    return false;
  }

  const acronym = targetSubject
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("");

  if (normalized === targetCode || normalized === targetSubject) {
    return true;
  }

  if (acronym.length >= 2 && normalized === acronym) {
    return true;
  }

  if (normalized.includes(targetSubject)) {
    return true;
  }

  if (targetCode && new RegExp(`\\b${escapeRegExp(targetCode)}\\b`).test(normalized)) {
    return true;
  }

  // Reject mixed/other subject labels such as "IT & AI" unless targetCode was explicitly given.
  if (/\b(?:ai|cs)\b|artificial intelligence|computer science/.test(normalized)) {
    return false;
  }

  return acronym.length >= 2 && new RegExp(`\\b${escapeRegExp(acronym)}\\b`).test(normalized);
}

/**
 * Determine whether a course (and any lesson belonging to it) qualifies for the campaign banner.
 */
export function isCourseEligibleForCampaign(
  course: CourseClassification | null | undefined,
  campaign: BookCampaignConfig = itBookCampaign,
): boolean {
  if (!course) return false;
  const classLevel = normalizeClassLevel(course.class_level);
  if (classLevel !== campaign.targetClass) return false;
  return isSubjectMatch(course.subject, campaign);
}

/**
 * Determine whether a promotional banner should be rendered for a given placement and course.
 * Homepage is intentionally exempt from course-level filtering.
 */
export function shouldRenderBookBanner(
  placement: BannerPlacement,
  course?: CourseClassification | null,
  campaign: BookCampaignConfig = itBookCampaign,
): boolean {
  if (!campaign.enabled) return false;
  if (!campaign.image.trim()) return false;
  if (!campaign.placements[placement]) return false;

  if (placement === "homepage") {
    return true;
  }

  return isCourseEligibleForCampaign(course, campaign);
}

/**
 * Validate an Amazon product URL. Rejects empty values, non-HTTPS URLs, non-Amazon hosts,
 * and bare Amazon homepage URLs so the banner never redirects to the generic homepage.
 */
export function getValidAmazonUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();
    const isAmazonHost =
      /^(?:www\.)?amazon\.[a-z]{2,3}(?:\.[a-z]{2})?$/.test(host) ||
      /^(?:amzn\.in|amzn\.to|a\.co)$/.test(host);

    if (!isAmazonHost) return null;
    if (url.pathname === "/" || url.pathname.length <= 1) return null;

    return url.href;
  } catch {
    return null;
  }
}

/**
 * Return the active Amazon product link only when the campaign status is "available"
 * and a valid product URL is configured.
 */
export function getActiveCampaignUrl(
  campaign: BookCampaignConfig = itBookCampaign,
): string | null {
  if (campaign.status !== "available") return null;
  return getValidAmazonUrl(campaign.amazonUrl);
}
