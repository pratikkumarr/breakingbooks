# Breaking Books AdSense setup

Reviewed 29 November 2026. This release prepares the site for ownership verification and review. Website ad serving is disabled. Continue using the AdSense account linked to YouTube.

> **Update, 27 December 2026:** the AdSense script now loads on every page except home and `/books/*`, by owner decision. This replaces the statements below that ad serving is disabled and that Auto ads must stay off. See the AdSense section of [PROJECT.md](PROJECT.md). The consent and child-privacy notes below still need action.

| Setting | Value |
| --- | --- |
| Site to add | breakingbooks.in |
| Publisher ID | pub-3263334715036325 |
| AdSense client | ca-pub-3263334715036325 |
| Canonical origin | https://breakingbooks.in |
| Ownership verification | Homepage meta tag or root ads.txt |
| Ad inventory | No approved paths or configured slots |

## Implementation and feature flags

- The Next.js Metadata API emits the Google verification tag. Metadata resolves before HTML is sent, so browsers and crawlers receive the same verification and canonical tags in the initial head. [public/ads.txt](public/ads.txt) serves the authorized seller record. Verification works independently of the live ad client. [Google’s supported verification methods](https://support.google.com/adsense/answer/7584263) · [Next.js metadata behavior](https://nextjs.org/docs/15/app/api-reference/config/next-config-js/htmlLimitedBots)
- [AdSense.tsx](components/ads/AdSense.tsx) uses the official AdSense script via Next.js Script after hydration. It uses a stable script ID, initializes each mounted slot once and checks the current route. It requires an exact reviewed URL, real responsive display slot, positive advertising consent and verified visitor eligibility. The container reserves 250 pixels for a future placement and stays blank when an ad is blocked or unfilled. Place a future slot below the first screen and away from navigation, video, download and progress controls.
- The [allowlist](lib/adsense.ts) is empty. Substantial original course overviews, lessons, notes or study articles could be reviewed for future placement. Home, catalog, trust pages, thin or incomplete lessons, errors, 404s, authentication, checkout, payments, profile, dashboard, admin and other private routes are excluded. Navigation removes the old manual slot. A previously loaded script can remain in the document during client-side navigation, so Auto ads must stay off with this architecture.
- Keep `NEXT_PUBLIC_ADSENSE_ENABLED=false` or omit it. Future serving requires `true` in the Vercel **Production** environment and a rebuild. The component also requires Next.js production mode and Vercel’s exposed `NEXT_PUBLIC_VERCEL_ENV=production`. Real slots, allowlisted routes and a certified consent and audience integration remain separate prerequisites. Set the flag to `false` and redeploy to stop future loading. Turn off the site’s Auto ads and remove or disable placements in AdSense as applicable for an account-side stop.
- Keep `NEXT_PUBLIC_WEB_ANALYTICS_ENABLED=false` pending an audience privacy review. If cleared for the audience, set it to `true` and rebuild. Privacy Settings then offers equal Allow and Reject controls. Analytics can run only after opt-in and measures `/` and `/about`. Events with queries or fragments are rejected, as are referrers with queries, fragments or private site paths. Reject withdraws permission for an already-loaded script and choices propagate across browser tabs. The browser stores the choice locally. Supabase uses essential session cookies independently.
- The updated Privacy Policy covers Supabase and Google authentication, Vercel hosting and optional analytics, Resend, support and progress data, ad cookies, preferences, minors, rights and deletion. The public contact address is the project inbox already used for contact-form notifications. The authenticated form is retained. The application collects no additional age data for advertising.
- The sitemap queries published courses with lessons visible to anonymous users. Empty courses and link-only lesson pages remain accessible and carry noindex. Course and lesson details wait for their server data, so missing URLs return a real 404. The existing navigation progress indicator shows loading during navigation. Private and utility routes are excluded from indexing and the sitemap. The PDF handler accepts public lesson files from this project’s storage. Legacy external HTTPS links open directly. YouTube thumbnails are delivered to browsers through the site’s image optimizer.
- Next.js and its ESLint config use version 15.5.29. The lockfile refreshes compatible Sharp, Nano ID and source-map-js releases. The package override replaces Next.js’s pinned PostCSS with the fixed 8.5.x line. [Next.js security release](https://github.com/vercel/next.js/releases/tag/v15.5.29)

## Vercel production release

1. Approve the release and deploy the reviewed commit via Vercel. Keep both feature flags false. Verify a Preview over HTTPS using the existing Supabase and Resend configuration. Keep service keys and Resend credentials in environment settings.
2. Open **Settings → Domains**. On 29 November 2026, the apex redirected to `www`, which returned 404 on `/ads.txt`. First set `breakingbooks.in` to serve the **Production** environment directly. Verify DNS and TLS. Then configure `www.breakingbooks.in` to permanently redirect to `breakingbooks.in`. The redirect is managed by Vercel to prevent a loop with the current edge configuration. Check both hosts, query strings, and valid old links. [Vercel domain configuration](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)
3. Set `NEXT_PUBLIC_SITE_URL=https://breakingbooks.in` in Production. Check the Supabase Auth Site URL, redirect allowlist and email templates for `/auth/callback`, `/auth/confirm` and `/auth/update-password` on the apex. Preserve still-needed aliases for previously emailed links. Check login, signup, email confirmation, recovery, Google login, enrollment and PDFs with a controlled account after cutover.
4. Allow anonymous access to public pages, the verification files and sitemap. Review Deployment Protection and WAF challenges for Googlebot, Mediapartners-Google and Google-Display-Ads-Bot. Keep dashboard and admin controls in place. [AdSense crawler access](https://support.google.com/adsense/answer/10532)
5. Check production before requesting review.

~~~powershell
curl.exe -sS -i https://breakingbooks.in/ads.txt
curl.exe -sS -I https://www.breakingbooks.in/ads.txt
curl.exe -sS -L https://www.breakingbooks.in/ads.txt
curl.exe -sS -A "Mediapartners-Google" https://breakingbooks.in/ | Select-String "google-adsense-account"
curl.exe -sS https://breakingbooks.in/robots.txt
curl.exe -sS https://breakingbooks.in/sitemap.xml
~~~

The apex file should respond with HTTP 200 and `text/plain`. The `www` URL should lead to the same response.

~~~text
google.com, pub-3263334715036325, DIRECT, f08c47fec0942fa0
~~~

## Google AdSense dashboard

1. Open [Google AdSense](https://adsense.google.com/) using the Google account linked to your YouTube channel. Open **Account → Settings → Account information** and verify `pub-3263334715036325`.
2. Open **Sites → New site** (or **Add site** on the homepage), enter `breakingbooks.in`, and save. If **Sites** is missing because the account is YouTube-only, open [AdSense Get started](https://adsense.google.com/start/), sign in with the same account, select **Continue**, enter the site and select **Start using AdSense**. Complete outstanding payments and site connection tasks under the existing payee. [Upgrade the linked AdSense for YouTube account](https://support.google.com/adsense/answer/9247020)
3. Select the site or click **Let's go** in the **Connect your site to AdSense** card. Choose **Meta tag** or **Ads.txt snippet**, confirm the value matches the deployed site, check the confirmation box and click **Verify**. [Connect your site](https://support.google.com/adsense/answer/7584263)
4. Check **Sites → Ads.txt status**. After recrawl the record should show **Authorized**. For **Not found** or **Unauthorized**, confirm the exact response body, ID and production redirect chain. Use the dashboard’s check-for-updates option if available. Google accepts same-domain redirects, while this project's release calls for an apex 200. [Check site status](https://support.google.com/adsense/answer/12170222) · [Troubleshoot crawling](https://support.google.com/adsense/answer/7679060)
5. Keep Auto ads disabled under **Ads → By site → Edit → Auto ads → Apply to site**. For future serving, configure the certified CMP and applicable age treatment below. Use the website settings for the website integration.
6. After verification and the content fixes, click **Request review**. Complete any other account setup that Google requests. Monitor **Sites** and your account email. **Ready** indicates site approval. For **Needs attention**, review the site details, fix the issues and request review again. [Google site status definitions](https://support.google.com/adsense/answer/12170222)
7. For future manual serving, open **Ads → By ad unit → Display ads**, name the unit, select **Responsive**, and click **Save and get code**. Use the real `data-ad-slot` from Google. After approval, integrate the reviewed routes, CMP and audience policy in code, test with simulated traffic, and only then turn on the production flag. Start with one in-content placement per eligible page, below substantial text. [Create a display ad unit](https://support.google.com/adsense/answer/9274025)
8. If future architecture isolates eligible pages at the document level and reliably enforces consent, configure **Ads → By site → Edit → Page exclusions → Manage → Add exclusion** before considering Auto ads. Use **All pages under this section** for `/admin`, `/dashboard`, and `/auth` and exact exclusions for auth entry, catalog, legal and other unsuitable pages. In **Overlay formats**, disable vignettes and anchors. Set a low in-page ad load and check the preview before **Apply to site**. [Auto ads settings](https://support.google.com/adsense/answer/9305577) · [Page exclusions](https://support.google.com/adsense/answer/9262311)
9. Monitor **Policy center** for crawler, privacy and placement issues. Check **Reports** and traffic sources for unexpected click or impression spikes. Investigate any invalid-traffic notice. Use intercepted ad scripts or fixtures for testing and keep production clicks and impressions out of test runs. [AdSense program policies](https://support.google.com/adsense/answer/48182) · [Policy center](https://support.google.com/adsense/answer/15689616)

## Consent and child privacy

### Advertising CMP

1. In Google AdSense **Privacy & messaging → European regulations**, create a message and select the site. Enter `https://breakingbooks.in/privacy`, select languages and review EEA, UK and Swiss coverage. Make consent, refusal and managing choices easy to find, review vendor choices, and publish when the technical integration is ready. Google supplies a revocation link and supports a custom revocation entry point. [Create the message](https://support.google.com/adsense/answer/10960768) · [Consent revocation](https://support.google.com/adsense/answer/10959060)
2. Google's AdSense-hosted message normally needs the AdSense tag. The current code holds that client until positive advertising consent. Use a separately initialized Google-certified web CMP that supports IAB TCF and can operate before the AdSense tag, or have Google and the owner validate a supported message-only bootstrap with no pre-consent ad requests. A published message alone leaves the code in verification mode. [Google's CMP requirement and certified list](https://support.google.com/adsense/answer/13554116) · [Message deployment guidance](https://support.google.com/adsense/answer/14660912)
3. Connect the certified CMP's current consent and withdrawal events and the reviewed visitor-eligibility decision to the component. Add its revocation control to `/privacy-settings`. Fail closed for missing region or age/eligibility, denial, expired consent, CMP errors or unknown policy. Test initial refusal, consent, withdrawal, multiple tabs and SPA transitions with blocked ad requests. Review other applicable regional privacy messages and opt-outs, including affected U.S. states. The local Web Analytics preference is independent.

### Age treatment and legal review

- Treat the Classes 9–12 audience as likely to include minors across the site. Keep school content and unknown-age sessions ad-free under the current policy. If counsel determines that all or part of the site requires child treatment, verify the property in Search Console and use Google's **Tag site for child-directed treatment** tool for the applicable property or URL scope. Keep future per-request settings consistent, because Google gives request tags precedence. AdSense uses **Tag for age treatment (TFAT)**, including `1` for child and `2` for teen. It supersedes TFCD and TFUA. Non-personalized ads and Google age settings cannot replace a lawful basis or parental consent. [Site-level tagging](https://support.google.com/webmasters/answer/3221080) · [TFAT](https://support.google.com/adsense/answer/9007197) · [Google’s teen protections](https://support.google.com/adsense/answer/12171027)
- India’s DPDP Act defines a child as under 18. On 29 November 2026, the first two commencement phases had passed. The principal processing provisions, including Section 9, and Rule 10 were scheduled for the 18-month phase in May 2027. Section 9 generally requires verifiable parental consent before processing children’s personal data, bars processing likely to harm their well-being, and restricts tracking, behavioral monitoring and targeted advertising directed at children. Review the specific Rule 12 and Fourth Schedule exceptions before relying on one. Confirm the current IT Act Section 43A and SPDI Rules analysis, and recheck commencement and exemptions before launch. [DPDP Act](https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf) · [Commencement notification](https://upload.indiacode.nic.in/showfile?actid=AC_CEN_45_0_00003_2023-22_1763464807080&filename=c56ceae6c383460ca69577428d36828b.pdf&type=hindinotification) · [DPDP Rules](https://upload.indiacode.nic.in/showfile?actid=AC_CEN_45_0_00003_2023-22_1763464807080&filename=dpdprules2025.pdf&type=rule) · [Rules and corrigendum](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa) · [SPDI Rules](https://meity.gov.in/sites/upload_files/dit/files/GSR313E_10511%281%29.pdf)
- Where the U.S. COPPA rule applies to a child-directed service or where a covered operator knows a visitor is under 13, review notice, verifiable parental consent, data retention and deletion, and the amended requirement for separate consent for covered third-party disclosures. Review GDPR territorial scope and Article 8 for consent-based services offered directly to children, the applicable EEA age threshold and UK Children's Code scope. Review Switzerland and other countries actually served. [FTC COPPA guidance](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) · [EU GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) · [UK ICO Children’s Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/services-covered-by-this-code/)
- Confirm the legal operator, provider and backup locations, retention and erasure schedules, validated rights-request and guardian workflows, contact ownership, and lawful bases. Review email signup and Google OAuth separately. The present reminder to consult a guardian is informational. Confirm deployed Supabase policies for profiles, contact messages, enrollments, progress, storage and admin privileges. These owner checks also matter with web ads off.

## Content audit and review readiness

The live sitemap listed seven courses on 29 November 2026. All nine linked lesson pages returned HTTP 200 anonymously and included a YouTube link and one or more PDF links. The lesson pages provide little on-page instruction. Keep genuine resources and add visible, original instruction. [Google Publisher Policies](https://support.google.com/adsense/answer/10502938)

| Course | Finding | Owner action |
| --- | --- | --- |
| [IT 402 Class 9 2026–27](https://www.breakingbooks.in/courses/it-402-class-9-2026-27) | Zero lessons | Publish original starter lessons with worked steps, examples and revision questions. |
| [IT 402 Class 10 2026–27](https://www.breakingbooks.in/courses/it-402-class-10-2026-27) | Zero lessons | Cover the current syllabus and explain differences from the older Class 10 course. |
| [AI 843 Class 11](https://www.breakingbooks.in/courses/ai-843-class-11) | Zero lessons | Add prerequisites, practical activities and original instruction. Check the displayed subject code and year. |
| [AI 843 Class 12](https://www.breakingbooks.in/courses/ai-843-class-12) | Zero lessons | Add first project units with a worked example and revision questions. |
| [AI 417 Class 9 2026–27](https://www.breakingbooks.in/courses/ai-417-class-9-2026-27) | Two lessons | Add a project-cycle walkthrough and a worked data-literacy example next to their videos. |
| [AI 417 Class 10 2026–27](https://www.breakingbooks.in/courses/ai-417-class-10-2026-27) | Three lessons | Add an AI ethics case, a modelling example and explanations for quiz answers. |
| [IT 402 Class 10 2025–26](https://www.breakingbooks.in/courses/it-402-10) | Four lessons | Label the older academic year clearly and add written documentation and spreadsheet walkthroughs. |

The following lesson pages need original on-page instruction.

- AI 417 Class 9. [AI Reflection, Project Cycle & Ethics](https://www.breakingbooks.in/courses/ai-417-class-9-2026-27/lessons/d94bd20c-0e2e-4492-adeb-f92f7059662e) · [Data Literacy](https://www.breakingbooks.in/courses/ai-417-class-9-2026-27/lessons/048a900d-5e4d-4d3d-b4a5-6048e9391465)
- AI 417 Class 10. [AI Project Cycle & Ethical Frameworks](https://www.breakingbooks.in/courses/ai-417-class-10-2026-27/lessons/661c7305-f997-4c1b-b338-3e526adfd63e) · [Advanced Concepts of Modeling in AI](https://www.breakingbooks.in/courses/ai-417-class-10-2026-27/lessons/d601994f-df82-42ac-9199-7c38f7797e79) · [CBSE Sample Paper 2027](https://www.breakingbooks.in/courses/ai-417-class-10-2026-27/lessons/8d06d4bd-da62-40d7-8ec5-cff93a18da8e)
- IT 402 Class 10 2025–26. [Digital Documentation](https://www.breakingbooks.in/courses/it-402-10/lessons/c0421aa4-7f00-45dc-9f2a-f629d6878b2d) · [Electronic Spreadsheet](https://www.breakingbooks.in/courses/it-402-10/lessons/00ec5e80-ff7c-46b4-8c03-aa1fb5a2e296) · [DBMS](https://www.breakingbooks.in/courses/it-402-10/lessons/fcb0978a-cc8d-4f5c-9c67-b86d4b16d276) · [Maintain a Healthy, Safe and Secure Working Environment](https://www.breakingbooks.in/courses/it-402-10/lessons/e219fc42-d685-4159-a66f-3f302279b92d)

Check redistribution rights for each PDF, image and video and review course descriptions and academic-year labels for overlap. This implementation leaves the course and lesson records intact. Substantial original material, rights clearance, lawful child-data handling and the Vercel domain cutover are the principal review dependencies. Ownership verification is independent of approval.

## Checks and troubleshooting

The final local build passed a clean npm install, standalone TypeScript, the production build, changed-file ESLint and `npm audit --omit=dev` with zero reported vulnerabilities. Repository-wide ESLint reports 13 existing errors and 18 warnings in unchanged files.

Chromium checked public pages and the footer at 390 px and 1440 px, a real lesson PDF, initial verification metadata, ads.txt, robots, sitemap, protected redirects and missing-route 404s. The final browser run recorded no console errors or ad requests. A separate development run with intercepted analytics verified acceptance, rejection, persistence and withdrawal in two tabs. Local Supabase and Resend fixtures covered password login, student admin denial and both email notification outcomes. The existing auth and schema diagnostic scripts ran against those fixtures. Production OAuth, reset and enrollment mutations, email delivery, certified CMP operation and activated ad slots still need their respective deployment or account checks.

A local, unthrottled mobile Chromium run measured LCP at about 472 ms on the home and catalog pages and 152 ms on Privacy Settings, with no layout shift recorded in that run. Field LCP, CLS and INP remain unverified.

~~~powershell
npm ci
node node_modules/typescript/bin/tsc --noEmit
npm run lint
npm run build
npm run start -- --hostname 127.0.0.1 --port 3105
~~~

- Confirm verification in initial homepage HTML and check ads.txt using a public or anonymous request. Test desktop and mobile navigation, console, legal links, protected redirects, a representative lesson and PDF, and lack of ad requests.
- Run a separate development server with `NEXT_PUBLIC_WEB_ANALYTICS_ENABLED=true` to test the optional flow. Intercept all analytics and advertising requests. Check no script before opt-in, acceptance, rejection, persistence, withdrawal on the same and other tabs, and no collection on excluded routes. Reset the flag after testing.
- For a missing course in the sitemap, confirm published status, anonymous Supabase access and at least one visible lesson. Check server logs for catalog errors. Verify Vercel domain configuration and WAF access if Google cannot find metadata or ads.txt.
- If a future placement cannot load, check the exact reviewed path, production flag, slot ID, account status, certified CMP and audience decision first. Keep the feature off while investigating. Before enabling any ads, measure mobile LCP, CLS and INP on an approved page using intercepted requests or test inventory, and then monitor real-user performance once legitimately live.

## Files changed

- Verification and deployment. `.env.example`, `.gitignore`, `next.config.ts`, `middleware.ts`, `public/ads.txt`, `app/layout.tsx`, `lib/site.ts`, `lib/adsense.ts`, `components/ads/AdSense.tsx`.
- Consent. `app/privacy-settings/page.tsx`, `components/AnalyticsPreferences.tsx`, `components/OptionalAnalytics.tsx`, `lib/privacy-preferences.ts`.
- Trust and contact. `app/about/page.tsx`, `app/disclaimer/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/contact/page.tsx`, `app/contact/actions.ts`, `app/contact/ContactForm.tsx`, `app/signup/page.tsx`, `components/TrustPage.tsx`, `components/Footer.tsx`.
- Catalog, SEO and access. `app/page.tsx`, `app/courses/page.tsx`, `app/courses/[slug]/page.tsx`, `app/courses/[slug]/lessons/[lessonId]/page.tsx`, `app/not-found.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/api/pdf-download/route.ts`, `lib/lesson-resources.ts`, `app/admin/layout.tsx`. The catalog `app/courses/loading.tsx` moved to `app/courses/CourseCatalogSkeleton.tsx`. The course and lesson detail `loading.tsx` files were removed.
- Dependencies. `package.json`, `package-lock.json`.
- Handoff. `ADSENSE_SETUP.md`.

## Git commands

Run from the repository root. The push creates a review branch. Review Vercel's automatic preview deployment settings before pushing.

~~~powershell
git switch -c codex/adsense-privacy
git add -A -- .gitignore .env.example ADSENSE_SETUP.md package.json package-lock.json next.config.ts middleware.ts public/ads.txt app/layout.tsx app/page.tsx app/not-found.tsx app/robots.ts app/sitemap.ts app/about/page.tsx app/disclaimer/page.tsx app/privacy/page.tsx app/privacy-settings/page.tsx app/terms/page.tsx app/contact/page.tsx app/contact/actions.ts app/contact/ContactForm.tsx app/signup/page.tsx app/admin/layout.tsx app/courses/page.tsx app/courses/loading.tsx app/courses/CourseCatalogSkeleton.tsx ':(literal)app/courses/[slug]/page.tsx' ':(literal)app/courses/[slug]/loading.tsx' ':(literal)app/courses/[slug]/lessons/[lessonId]/page.tsx' ':(literal)app/courses/[slug]/lessons/[lessonId]/loading.tsx' app/api/pdf-download/route.ts components/Footer.tsx components/TrustPage.tsx components/AnalyticsPreferences.tsx components/OptionalAnalytics.tsx components/ads/AdSense.tsx lib/adsense.ts lib/site.ts lib/lesson-resources.ts lib/privacy-preferences.ts
git diff --cached --check
git commit -m "feat: integrate Google AdSense and improve privacy compliance"
git push -u origin codex/adsense-privacy
~~~
