# Breaking Books — Progress Log

## 2026-09-16 — PDF Download: Named Filename via Proxy

### Feature
When a user downloads a lesson PDF, the browser saves the file using the **lecture title** as the filename instead of the UUID-based Supabase Storage filename.

### Files Created / Modified
| File | Change |
|---|---|
| `app/api/pdf-download/route.ts` | **New** — GET route handler that proxies a PDF from Supabase Storage and responds with `Content-Disposition: attachment; filename="<title>.pdf"` |
| `app/courses/[slug]/lessons/[lessonId]/page.tsx` | **Modified** — Download link now points to `/api/pdf-download?url=…&filename=…` instead of directly to the Supabase URL |

### Why a proxy?
The HTML `download` attribute is silently ignored by browsers for cross-origin URLs (Supabase Storage lives on `*.supabase.co`). A same-origin proxy is required so `Content-Disposition` controls the filename.

### Implementation Notes
- Filename is sanitized (`<>:"/\|?*` and control chars stripped).
- Falls back to the UUID-based Supabase filename if `filename` query param is missing.
- Supabase Storage files are **not** renamed or moved.
- `Cache-Control: private, max-age=60` avoids hammering Supabase on repeated downloads.

---

## 2026-10-15 — Multiple Resources per Lesson + Admin-Editable Labels

### Feature
- Admins can now attach **multiple PDF resources** to a single lesson (instead of one).
- Each resource has an optional **admin-set label** that appears as the card title in the Resources sidebar.
- If the label is left blank, the card defaults to **"Lesson PDF"** (backward-compatible behaviour).
- The downloaded filename also uses the resource label (falling back to the lesson title if no label).

### Files Modified
| File | Change |
|---|---|
| `components/admin/lessons-manager.tsx` | **Rewritten** — The single `pdf_url` file upload section is replaced with a dynamic list of resources. Each resource entry has a label input and a `FileUpload` widget. Resources are stored as a JSON array (`[{"url":"…","label":"…"}]`) in the existing `pdf_url` column. |
| `app/courses/[slug]/lessons/[lessonId]/page.tsx` | **Modified** — Added `parseResources()` helper + `Resource` type. The Resources sidebar now loops over all resources and renders one card per resource. |

### Database schema
**No schema changes made.** The existing `pdf_url TEXT` column on `lessons` is reused as a JSON string (`[{"url":"…","label":"…"}]`). Legacy plain-URL values are handled transparently by `parseResources()`.

### Backward Compatibility
- Old lessons that have a plain URL in `pdf_url` are parsed as a single resource with an empty label → displayed as "Lesson PDF" exactly as before.
- Old lessons with no `pdf_url` show no Resources sidebar.

### Implementation Notes
- `parseResources(raw)` is the single source of truth for parsing — defined identically in the admin component and the lesson viewer, so both sides stay in sync.
- Only resources with a non-empty URL are persisted (`validResources` filter in `handleSaveLesson`).
- The lesson list row now shows a resource count badge (e.g. "· 3 resources") for quick admin reference.
- Download filenames: label → lesson title → Supabase UUID fallback (handled by the proxy route).

---

## 2026-12-17 — Centralised Promotional Banner System (CBSE Class 10 IT 402 Book Launch)

### Feature
- Added a centralised, config-driven promotional banner system (`itBookCampaign`) for the upcoming **CBSE Class 10 Information Technology (402) Question Bank + Sample Papers (2026–27)** book using pre-optimised `/it-book-banner.webp` (`1672×941`, 138 KB).
- Displays on the homepage (above the hero section, priority-loaded), on all Class 10 IT (402) course pages (between course intro and lessons), and automatically on all lessons belonging to eligible Class 10 IT (402) courses (directly below the Resources card in the lesson sidebar).
- Enabled `images: { unoptimized: true }` in `next.config.ts` and converted `homepage-banner.png` (2.28 MB) → `homepage-banner.webp` (188 KB) so all local and remote (`*.supabase.co`, `i.ytimg.com`) images bypass Vercel's `/_next/image` endpoint, eliminating Hobby Image Optimization quota exhaustion.
- Excludes Class 9 IT, Class 10 AI (417), Class 11/12 courses, and non-course routes (admin, auth, contact, legal pages).

### Files Created / Modified
| File | Change |
|---|---|
| `lib/campaigns.ts` | **New** — Centralised `itBookCampaign` config, class/subject eligibility matching, placement checks, and Amazon product URL validation. |
| `components/BookLaunchBanner.tsx` | **New** — Reusable Server Component using `next/image` with intrinsic aspect ratio preservation, responsive placement max-widths, and Coming Soon vs Available link handling. |
| `app/page.tsx` | **Modified** — Renders `BookLaunchBanner` (`placement="homepage"`) below the navbar and above the hero section. |
| `app/courses/[slug]/page.tsx` | **Modified** — Selects `class_level, subject` in `getPublicCourse` and renders `BookLaunchBanner` (`placement="coursePages"`). |
| `app/courses/[slug]/lessons/[lessonId]/page.tsx` | **Modified** — Includes parent course `class_level, subject` in `getPublicLesson` and renders `BookLaunchBanner` (`placement="lessonPages"`). |
| `PROJECT.md`, `AI_HISTORY.md` | **Modified** — Documented campaign configuration and classification approach. |

### Classification & Zero-Extra-Query Notes
- Supabase `courses` stores `class_level` (e.g. `"10"`) and `subject` (e.g. `"IT"` or `"AI"`) without a dedicated `subject_code` column. Eligibility matches `class_level === 10` and `subject` matching `"IT"`, `"Information Technology"`, or `"402"` while rejecting conflicting codes (`417`, `802`, `843`) and other subjects.
- Both course and lesson pages reuse their existing `courses` query, adding zero extra database queries and requiring no schema changes.

---

## 2026-12-21 — Full rebuild ("warm and lively") — branch `rebuild`

### What changed
- All pages and components were rewritten. The back end, URLs and data are unchanged (see PROJECT.md → Architecture).
- New study experience: each unit page has video or "Video coming soon", notes with a contents list and reading progress, downloads, a quiz (instant feedback, score, retry wrong answers, review), flashcards built from the notes' key terms, mark complete and previous/next.
- New pages: `/practice` (all quizzes), `/books` (free preview PDF, ₹99 PDF launch offer), `/books/[slug]/buy` (payments coming soon).
- Dashboard: stats, continue card, course progress rings, recent quiz scores, My Library placeholder.
- Admin: course and unit management with reordering; unit editor with Video & PDFs, Notes (toolbar, format guide, image upload, live preview) and Quiz (form editor, MCQ and assertion-reason, bulk paste).
- AdSense-ready in-content ad slots on notes pages (off until env vars are set). Privacy Policy and Terms updated for quiz scores, local storage, ads and book purchases.

### Database (NOT run automatically — run in the Supabase SQL editor, in order)
1. `supabase/migrations/20261221_study_content.sql`: three new tables plus RLS. Additive only.
2. `supabase/seed/it402_class10_2026_27.sql`: course `it-402-class-10-2026-27` gets 9 units (the existing Unit 1 plus 8 new ones without video), about 112k characters of notes and 480 quiz questions (356 MCQ + 124 assertion-reason). The existing Sample Paper lesson moves to the end.

### Files
- Book preview: `public/books/it-402-class-10-preview.pdf` (11 pages) and `public/books/it-402-class-10-cover.webp`.
- Figures: `public/notes/it-402/*.webp` (14).
- Scripts: `scripts/build_it402_seed.py`, `scripts/build_book_preview.py`.

## 2026-12-21 — Course thumbnails converted to WebP (live data change, approved)
- Ran `scripts/convert-thumbnails-to-webp.mjs --apply`. All 7 course thumbnails now point to WebP copies in the `course-thumbnails` bucket: 44.4 MB → 0.8 MB in total.
- The original PNGs were deleted from storage on 2026-12-22 (24 unused files, 72 MB) after a local backup outside the repo, so the undo SQL was removed.

## 2026-12-22 — Razorpay payments for the book PDF (branch `payments`)
- Checkout at `/books/[slug]/buy`: log in, pay ₹99 in the Razorpay popup, PDF available at once on the page and in My Library on the dashboard.
- Server-side price, signature verification, order re-check with Razorpay, webhook backup, private-bucket download with 60-second signed links.
- New `/refunds` policy page, linked from the footer, terms and checkout.
- To go live: run `supabase/migrations/20261222_book_orders.sql`, upload the full PDF to the private `book-files` bucket as `it-402-class-10-2026-27.pdf`, set the Razorpay env vars locally and in Vercel, add the webhook in Razorpay.

## 2026-12-22 — Book price changed to ₹49
- `pdfOffer.price` in `lib/books.ts` is now 49 (launch price for the first 100 buyers). Every price on the site reads from it.

## 2026-12-22 — Faster pages
- Before: live course pages took 2.4-2.8 s to respond, `/practice` 2.0 s, `/courses` 1.5-2.0 s (server in Washington, database in Singapore, several queries one after another).
- Moved the server to Singapore, cached public content, and stopped loading full notes just for the "Notes" badge. See PROJECT.md, "Speed".
