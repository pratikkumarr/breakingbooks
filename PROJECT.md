# Breaking Books — Project Context

## Stack
- Next.js 15 (App Router, stable — do NOT upgrade to Next 16, caused unresolved Edge runtime bugs)
- Supabase (Postgres + Auth + Storage) — @supabase/ssr for session handling
- Tailwind CSS, deployed on Vercel
- Resend for transactional email

## Design system: "warm and lively" (rebuild, December 2026)
Tokens live in `app/globals.css` (`:root` + `@theme inline`). Never hard-code colours in components.

| Token (Tailwind) | Value | Use |
|---|---|---|
| `cream` | `#FBF6EC` | Page background |
| `surface` | `#FFFFFF` | Cards |
| `mint` / `sand` | `#E4F1E6` / `#F4ECDD` | Soft panels / placeholders |
| `ink` / `muted` | `#1D2B21` / `#5A6357` | Text (13.7:1) / secondary text (5.8:1) |
| `line` / `line-strong` | `#E6DCCB` / `#8C8574` | Borders / input borders (3.7:1) |
| `brand` / `brand-deep` | `#2D6A43` / `#1E4A2F` | Logo green: buttons, links / hover, dark bands |
| `marigold` (+ `-soft`, `-ink`) | `#F5B83D` | Warm highlight fills. Never used as text on cream. |
| `coral` (+ `-soft`) | `#B4432A` | Errors, wrong answers |

- Fonts: **Fraunces** (headings, `font-display`, soft optical axis) and **Atkinson Hyperlegible Next** (body), via `next/font/google`.
- Shapes: rounded cards (`rounded-2xl`/`rounded-3xl`) with `shadow-[var(--shadow-card)]`, pill buttons (`buttonStyles()` in `components/ui/button-styles.ts`: primary, secondary, ghost, warm, danger). Tap targets are at least 44px.
- Motion: short hover lifts, a quiz-result "pop", the flashcard flip and a reading-progress bar. All are switched off by the global `prefers-reduced-motion` rule.
- Illustrations: original inline SVGs in `components/Illustrations.tsx`.
- Global element styles sit in `@layer base`, so utilities can override them.

## Architecture (rebuild)
- Kept from before (back-end): `utils/supabase/*`, `middleware.ts`, `app/auth/*` (actions, callback, confirm), `app/api/pdf-download`, server actions (`app/courses/actions.ts`, `app/contact/actions.ts`, `app/dashboard/profile/actions.ts`, `app/admin/users/actions.ts`, `app/actions/youtube.ts`), `lib/campaigns.ts`, `lib/privacy-preferences.ts`, `lib/lesson-resources.ts`, `components/ads/AdSense.tsx`, `components/OptionalAnalytics.tsx`.
- Everything else (all pages and components) was rewritten. URLs are unchanged, plus new ones: `/practice`, `/books`, `/books/[slug]`, `/courses/[slug]/lessons/[id]/quiz`, `/courses/[slug]/lessons/[id]/flashcards`.
- A **lesson** is shown to students as a "unit". The unit page has a video (or "Video coming soon" when `youtube_url` is empty), notes, downloads, mark-complete and previous/next.
- Notes and quizzes are stored in Supabase and edited in the admin panel: **Admin → Courses → course → unit → tabs Video & PDFs / Notes / Quiz**.

### Speed (server region and shared cache)
- `vercel.json` runs the server in Singapore (`sin1`), next to the Supabase database (`ap-southeast-1`). If the database ever moves region, change this too.
- Public pages read published content from `lib/public-content.ts`: an anon client without cookies, cached for 5 minutes under the tag in `lib/content-tag.ts`. Never read user data there, because it is shared between visitors.
- Every admin save calls `refreshPublicContent()` (`lib/refresh-content.ts`) so changes show at once. Any new admin editor must do the same. Edits made directly in Supabase can take about 5 minutes to appear.
- Login, progress, scores and orders are always read live. The admin panel uses live reads too (`lib/study-data.ts`).

## Study content (notes + quizzes)
- Tables (migration `supabase/migrations/20261221_study_content.sql`): `lesson_notes` (one body per lesson), `quiz_questions` (`kind` = `mcq` or `ar`, `options text[]`, `correct_index`, optional `topic` and `explanation`), `quiz_attempts` (a student's scores). RLS: public read when the course is published; only admins write; students insert and read their own attempts. Helpers `is_admin()` and `lesson_is_public()` are SECURITY DEFINER functions.
- Pages work without the migration: notes and quizzes are simply hidden.
- **Notes format** (parser in `lib/notes.ts`, renderer in `components/notes/NotesRenderer.tsx`): `# Chapter`, `## Section`, `### Small heading`, `- point`, `- **Term**: meaning` (also becomes a flashcard), `1. step`, `| table | row |` (first row is the header), `![Caption](url)`, `~code line`, `> **Exam tip**: text`, and inline `**bold**`, `*italic*`, `` `code` ``.
- **Quiz bulk paste** (`lib/quiz.ts`): blocks of `Q:` plus `a) b) c) d)` with `*` after the correct option (optional `Explanation:` / `Topic:` lines), or book format `Q: question ;; correct ;; wrong ;; wrong ;; wrong` and `AR: assertion ;; reason ;; a|b|c|d`.
- IT 402 (Class 10, 2026-27) content comes from the book source: `scripts/build_it402_seed.py` writes `supabase/seed/it402_class10_2026_27.sql` and `public/notes/it-402/*.webp`. Only notes, MCQs and assertion-reason questions are published. Written-answer questions and sample papers stay in the book.

## Books and payments
- Book promotion (`components/BookSpotlight.tsx`): `BookRibbon` is the marigold strip at the top of the home page; `BookPromo` is the large feature right after the home hero (`size="hero"`) and in compact form (`size="compact"`) above the results on `/courses`, above the quiz list on `/practice` and above "My courses" on `/dashboard`. Both take a list from `lib/books.ts`: two or more books share one banner, a single book gets `BookSpotlight`. `/courses` narrows to the filtered subject's book and `/dashboard` hides books the student owns. Course and unit sidebars show the book whose `courseSlug` matches.
- Ads show the cover cut out of its white background (`Book.cutout`, made by `scripts/build_book_cutouts.py`) on a card tinted to match it (`Book.tone`: lavender for IT, mint for AI).
- Promo copy lives in `lib/books.ts` (`shortName`, `tagline`, `badge`, `hooks`). Keep it aspirational ("Aim for 100/100"); never promise a guaranteed score, which would be misleading under consumer law and would contradict the Educational Disclaimer.
- `/books` shows the books side by side from `lib/books.ts`. Each book has its own page, `/books/[slug]`, with its details and checkout together; the old `/books/[slug]/buy` redirects there. Previews load only on click (`components/BookPreviewButton.tsx`): a pop-up on large screens, a new tab on phones. Free preview PDF: `public/books/it-402-class-10-preview.pdf`, built by `scripts/build_book_preview.py` (cover image, pp. i–iv, 1–2, Sample Paper 4 pp. 122–123, p. 131, p. 79). The AI 417 preview and cover come from `scripts/build_ai417_preview.py`.
- Two books are sold: IT 402 and (since 2 Jan 2027) AI 417, both Class 10. To add another, add it to `lib/books.ts` and upload its PDF to `book-files` under `pdfFile`.
- Books are sold online only, as PDFs. There is no printed or Amazon edition. PDF offer, counted separately for each book: ₹49 (`pdfOffer.price`; was ₹99 until 22 Dec 2026), launch price for the first 100 paid orders (`pdfOffer.limit`). After that buyers are charged `pdfOffer.regularPrice` (₹99), which is shown struck through beside the launch price (`components/RegularPrice.tsx`). The promo cards read fixed values, so once 100 copies are sold set `price` to 99 and remove the launch note.
- **Payments: Razorpay** (Orders API + Standard Checkout, no npm package).
  - `lib/razorpay.ts` (server only): create/fetch order, payment and webhook signature checks.
  - `lib/orders.ts` (server only): service-role client, `getOfferState` (price from paid-order count), `markOrderPaid` (idempotent, checks amount), `getOwnedBookSlugs`.
  - `app/books/actions.ts`: `startCheckout` (login required; price decided on the server; inserts a `created` row) and `confirmPayment` (signature check, then re-reads the order from Razorpay and marks it paid only if Razorpay says `paid`).
  - `app/api/razorpay/webhook/route.ts`: `order.paid` and `payment.failed`, signature-checked on the raw body. Covers buyers who close the tab.
  - `app/api/books/[slug]/download/route.ts`: checks a paid order with the user's RLS client, then redirects to a 60-second signed URL from the private `book-files` bucket (`Book.pdfFile`).
  - Table `book_orders` (migration `20261222_book_orders.sql`): users can only read their own rows; all writes use the service role.
  - Env vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, plus the existing `SUPABASE_SERVICE_ROLE_KEY`. Without them the buy page shows "Payments opening soon".
  - Password login accepts a safe same-site `next` path so buyers return to checkout. Google login still returns to the home page.
- Paid content rule: the full book PDF must never be in `/public` or the repo. It lives only in the private `book-files` bucket. `Book.readerSlug` stays reserved for a future online reader.
- `/refunds` is the refund, cancellation and delivery policy (Razorpay requires one). Its time limits are the owner's business decisions.

## Images (WebP only, no Vercel optimisation)
- `next.config.ts` keeps `images: { unoptimized: true }`. Every image the site shows is WebP: `logo-96.webp` (header), `logo-512.webp` (structured data), `icon-192.webp` (favicon), book cover, campaign banner, notes figures, and YouTube thumbnails from `i.ytimg.com/vi_webp/<id>/hqdefault.webp`.
- Only two small PNGs remain, on purpose: `apple-touch-icon.png` (iOS needs PNG) and `share-image.png` (link previews in WhatsApp and Facebook don't reliably support WebP). The old 318 KB `Logo.png` was removed.
- Admin uploads go through `lib/to-webp.ts`: images are converted to WebP (max 1600px wide) in the browser before reaching Supabase Storage.
- Older course thumbnails in Supabase were large PNGs. `scripts/convert-thumbnails-to-webp.mjs` converts them: a dry run by default, `--apply` to upload WebP copies and update `courses.thumbnail_url`. The 24 unused PNGs were deleted from Supabase on 22 Dec 2026 after a local backup.

## AdSense
- The AdSense script (`components/ads/AdSenseScript.tsx`, in the root layout) loads on every page except home and `/books/*` (`isAdFreePath` in `lib/adsense.ts`), so ads never compete with the book promotion there. Entering those pages from a page with ads does a full page load, because a loaded script survives in-app navigation. Auto ads are switched on or off in the AdSense dashboard; these requests carry no age tag, but `nonPersonalizedAdsCode` (`lib/adsense.ts`, at the top of the root layout body) requests non-personalised ads for everyone. The privacy policy promises this, so keep them in step.
- The separate manual slot can only render on unit pages (`/courses/*/lessons/*`), inside the notes after chapters 1 and 3 (`components/ads/AdSlot.tsx`). Never on auth, dashboard, admin, quiz or flashcard pages.
- The manual slot stays OFF until Vercel Production has `NEXT_PUBLIC_ADSENSE_ENABLED=true`, `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` (after turning on Google's consent message in AdSense → Privacy & messaging) and `NEXT_PUBLIC_ADSENSE_SLOT_NOTES=<ad unit id>`. Its requests are tagged for a teen audience.

## Names
- `lib/people.ts`: `legalName = "Pratik Kumar"` for official uses (book author, copyright, legal pages, invoices); `teacherName = "Pratik Attri"` for the teaching persona.

## Core product decisions
- ALL course/lesson content (browsing, videos, PDFs) is public — no login required to view.
- Login is ONLY required for: enrolling, progress tracking ("mark complete"), contact form, profile editing.
- Every login-gated action must still be VISIBLE to logged-out users — clicking it redirects to /login, never hides the feature entirely.
- Lesson videos: NOT embedded — show YouTube thumbnail, click opens YouTube in new tab (intentional, drives channel views).
- No mobile/phone auth (SMS costs money) — email/password only.

## Database schema (source of truth — check actual Supabase schema before assuming)
- `profiles`: id (=auth.users.id), full_name, class_level, role ('student'|'admin'), created_at
- `courses`: id, title, slug, description, class_level, subject, thumbnail_url, published (bool), featured (bool), created_at
- `lessons`: id, course_id, title, order_index, youtube_url, pdf_url, duration_min, created_at
- `enrollments`: id, user_id, course_id, enrolled_at
- `lesson_progress`: id, user_id, lesson_id, completed (bool), completed_at
- `contact_messages`: id, user_id, name, email, message, created_at (login required to submit)
- RLS: courses/lessons publicly readable if published=true; enrollments/progress/contact scoped to own user_id; admin role required for course/lesson writes (checked via profiles.role = 'admin')

## Known gotchas (from painful debugging — don't repeat)
- Middleware: the current `middleware.ts` uses `createServerClient` from `@supabase/ssr` to refresh the session cookie on each request and to redirect `/dashboard` and `/admin` (logged out) and `/login` and `/signup` (logged in). This works in production. An earlier version hit `__dirname is not defined` on the Edge runtime. If that returns, fall back to a cookie-existence check (`sb-*-auth-token`), accepting that it loses the session refresh. Real auth and role checks always happen in server components.
- Env vars must be added to BOTH `.env.local` (local) AND Vercel dashboard (Production, at minimum) — local env never syncs to Vercel automatically.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only, NEVER prefix with NEXT_PUBLIC_, bypasses all RLS.
- If Vercel deployment shows stale/wrong behavior that doesn't match local despite correct code: try a full project delete + reimport before extensive debugging — build cache issues have occurred.

## Admin
- `/admin` — dashboard stats (course/user/enrollment counts)
- `/admin/courses` — course + lesson CRUD, including PDF/thumbnail upload
- `/admin/users` — view users, promote/demote role (server-side admin check required, confirmation dialog required, admin cannot demote self)

## Content policy
- No "edtech" as a term anywhere in copy.
- Homepage hero: "Welcome to" (ink) / "Breaking Books" (brand green with a marigold highlight).
- Never invent prices, reviews, ratings, student counts or testimonials. Unknown values stay as clearly marked placeholders.
- Name is a Breaking Bad reference — homage in name only, NOT in visual theme (copyright + audience-appropriateness concerns, deliberately decided against a full reskin).

## TODO before enabling AdSense:
update /privacy cookies section to accurately describe ad-related cookies/tracking, add a cookie consent banner if required for your audience/region, review AdSense's policies on sites primarily used by minors (CBSE Class 9-12 students — Google has specific requirements around ads on child-directed or mixed-audience content, must be reviewed before enabling).

## Promotional Book Campaign System
- The campaign is now switched off (`enabled: false`), because its banner artwork advertises the Amazon printed edition, which is no longer sold. Course and unit sidebars show the "Get the PDF" card (`components/BookPromoCard.tsx`) instead. To run a new campaign, add new artwork and set `enabled: true`.
- **Centralised config & eligibility**: `lib/campaigns.ts` (`itBookCampaign`) controls global toggle (`enabled`), artwork (`image`, `imageWidth`, `imageHeight`), launch state (`status`: `'coming-soon' | 'available'`), Amazon product URL (`amazonUrl`), and per-placement toggles (`placements`: `homepage`, `coursePages`, `lessonPages`).
- **Component**: `components/BookLaunchBanner.tsx` (Server Component using `next/image` with `unoptimized` serving pre-optimised `/it-book-banner.webp` at intrinsic `1672x941` aspect ratio, priority loading on homepage, lazy loading on course/lesson pages, and external link activation only when `status === 'available'` and `amazonUrl` is a valid non-homepage HTTPS Amazon URL). Lesson pages render it directly below the Resources card in the lesson sidebar.
- **Image optimisation strategy**: `next.config.ts` sets `images: { unoptimized: true }` alongside pre-optimised static WebP assets (`it-book-banner.webp`, `homepage-banner.webp`), eliminating reliance on Vercel Hobby Image Optimization transformations (5,000/month cap) while preserving remote Supabase/YouTube image compatibility and transparent PNG/SVG assets (`Logo.png`, `*.svg`).
- **Course classification approach**: `courses` has no dedicated `subject_code` column (`courses.subject` stores `"IT"` / `"AI"` and `courses.class_level` stores `"9"`–`"12"`). Eligibility is derived dynamically from the parent course's `class_level` and `subject` via `isCourseEligibleForCampaign()` (matching Class 10 + `"IT"` / `"Information Technology"` / `"402"` while rejecting Class 9/11/12 and AI/417/802/843). Lessons inherit eligibility directly from their parent course query with zero extra database queries or schema changes.