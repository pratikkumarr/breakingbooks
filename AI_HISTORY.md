# AI Tools Modification History

This document serves as a reference for changes and features implemented by AI coding assistants in this project. Keeping a record helps future AI sessions understand the context of recent architectural decisions, additions, and bug fixes.
AI Tool must add every change in this file

## Date: 2026-08-03

### 1. YouTube Video Duration Auto-Fetching
- **Files Modified/Created**: 
  - `app/actions/youtube.ts` (New Server Action)
  - `components/admin/lessons-manager.tsx` (Modified)
- **Description**: Added a feature to automatically fetch the duration of YouTube videos in the admin lessons manager. 
- **Implementation Details**:
  - Implemented a Next.js Server Action (`fetchYoutubeVideoDuration`) to securely call the YouTube Data API v3 using `process.env.YOUTUBE_API_KEY`, keeping the key hidden from the client.
  - Handled parsing of standard YouTube URLs (both `youtube.com?v=ID` and `youtu.be/ID`).
  - Parsed the returned ISO 8601 duration (e.g., `PT15M33S`) into total minutes.
  - Added a "Fetch Duration" button next to the YouTube URL input in the lesson form, complete with a loading state, error handling (inline error text), and the ability for admins to manually override the fetched duration.

### 2. Supabase PKCE Email Confirmation Flow
- **Files Modified/Created**: 
  - `app/auth/confirm/route.ts` (New Route Handler)
  - `app/auth/actions.ts` (Modified)
  - `app/page.tsx` (Modified)
  - `components/ui/toast.tsx` (New Component)
- **Description**: Fixed the issue where users were not automatically logged in after clicking the verification link in their email.
- **Implementation Details**:
  - Created the `/auth/confirm` API route to intercept the verification link, read `token_hash` (or `code`), and call `supabase.auth.verifyOtp` (or `exchangeCodeForSession`). This completes email verification and establishes a server session simultaneously.
  - Modified the signup action to explicitly pass `emailRedirectTo: \`\${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm\`` to ensure the confirmation link routes to the handler.
  - Updated the route handler to append `?verified=true` to the URL upon successful redirection.
  - Added a `Toast` component and updated the homepage (`app/page.tsx`) to read the `searchParams`. If `verified=true` is present, it displays a success toast saying "Email verified! You're now logged in."
  - **Note for Developers**: The Supabase Dashboard "Confirm signup" email template should use `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` as the confirmation link to leverage this flow correctly.

## Date: 2026-12-17

### Centralised Promotional Book Banner System (`itBookCampaign`)
- **Files Created**:
  - `lib/campaigns.ts` — Centralised campaign config (`itBookCampaign`) and dynamic course/placement/Amazon-URL helpers.
  - `components/BookLaunchBanner.tsx` — Reusable Server Component wrapping `next/image` (`/it-book-banner.png`, `1672x941`) with placement-aware responsive sizing and Coming Soon / Amazon Available behaviour.
- **Files Modified**:
  - `app/page.tsx` — Added homepage banner immediately below navbar and above hero section with `priority` loading.
  - `app/courses/[slug]/page.tsx` — Extended `getPublicCourse` to select `class_level, subject` and mounted `BookLaunchBanner` between course intro and lessons list.
  - `app/courses/[slug]/lessons/[lessonId]/page.tsx` — Extended `getPublicLesson` to include parent course `class_level, subject` and mounted `BookLaunchBanner` below the lesson viewer/resources area.
  - `PROJECT.md`, `progress.md` — Documented campaign architecture and course classification rules.
- **Classification Note**: `courses` has no `subject_code` column (`courses.subject` stores `"IT"` / `"AI"`). `isCourseEligibleForCampaign()` normalises `class_level` and matches `subject` against `"IT"`, `"Information Technology"`, and `"402"` while excluding other classes and subjects/codes (`417`, `802`, `843`).

### WebP Migration & Zero-Quota Image Optimization Strategy
- **Root Cause Fixed**: Vercel Hobby Image Optimization transformations (5,000 limit) were exhausted, breaking `/_next/image` requests (and `public/it-book-banner.png` was replaced with `public/it-book-banner.webp`).
- **Files Modified**:
  - `lib/campaigns.ts` — Updated `itBookCampaign.image` to `/it-book-banner.webp`.
  - `components/BookLaunchBanner.tsx` — Added `unoptimized`, removed `quality={90}`, updated `lessonPages` `sizes` for sidebar placement.
  - `app/courses/[slug]/lessons/[lessonId]/page.tsx` — Moved `BookLaunchBanner` directly below the Resources card in the lesson sidebar column.
  - `app/page.tsx` — Migrated ambient background from `/homepage-banner.png` (2.28 MB) to `/homepage-banner.webp` (188 KB) and removed `quality={50}`.
  - `next.config.ts` — Enabled `images: { unoptimized: true }` globally to eliminate Vercel runtime image transformation quota usage across local and remote (`*.supabase.co`, `i.ytimg.com`) images.

## Date: 2026-12-21

### Full rebuild (branch `rebuild`, not merged or deployed)
- The earlier light "textbook" redesign is kept in `git stash` ("redesign (light textbook) work, pre-rebuild"). The `rebuild` branch starts from `main`.
- Deleted every page and component and rewrote them with a "warm and lively" design system (Fraunces + Atkinson Hyperlegible, logo green + marigold).
- Added DB-backed notes and quizzes (migration + seed SQL for the user to run), admin editors for them, quiz runner, flashcards, practice hub, Books page with a free preview PDF and ₹99 offer (no payments), dashboard quiz stats, sitemap entries for unit and quiz pages, and AdSense in-content slots gated by env vars.
- Back-end files were kept unchanged, apart from removing unused variables flagged by lint.
- `lib/campaigns.ts`: homepage placement set to `false` (the home page has its own book section).

### WebP-only images (2026-12-21)
- Replaced `Logo.png` uses with `icon-192.webp`, `logo-512.webp` and `logo-96.webp`. Kept `apple-touch-icon.png` and `share-image.png` for iOS and link-preview compatibility.
- YouTube thumbnails now use `vi_webp/.../hqdefault.webp` (checked: all 11 lesson videos return 200).
- Admin image uploads are converted to WebP client-side (`lib/to-webp.ts`).
- Added `scripts/convert-thumbnails-to-webp.mjs` for the Supabase course thumbnails (dry run: 44.4 MB → 0.8 MB).

### Dashboard tiles + online-only book (2026-12-21)
- Dashboard course tiles are now a single link, so the whole tile opens the course.
- Removed the Amazon printed-edition option: `lib/books.ts` (amazon fields), `/books` offer box and the Terms wording. Turned off `itBookCampaign`, since its artwork says "Launching soon on Amazon".
