# Validation and launch acceptance

Validation date: 2026-09-22.

## Executed

- `npm install` — passed; lockfile included.
- `npm run build` — passed with TypeScript checking and generated static metadata.
- Supabase-enabled build — passed with test-only environment values. No real keys were used or committed.
- `npm audit --omit=dev --audit-level=high` — reported zero known vulnerabilities at the time of checking.
- Playwright Chromium frontend suite — **8 passed (refinement run: 1.2 minutes)**. Checks all eight requested widths (360, 390, 430, 768, 1024, 1280, 1440, 1920), desktop/mobile navigation, continuous scroll intro and skip behavior, final hero, reduced motion, editorial video playback, gallery filters/keyboard/close/swipe, contact URL targets, authorized and unauthorized dashboard states, service CRUD/reordering, gallery upload/replacement/unpublishing/deletion, business updates, shop-photo upload/display and logout. The new form tests check appointment and query message encoding, recipient number and validation; map tests check the real iframe URL boundary.
- Desktop/mobile hero, drawn-lotus opening, contact/form and CTA/footer screenshots reviewed visually. The intro-logo race observed during fast skipping was fixed. Lazy image checks wait for decoding before visual capture.
- The map/form and About image tests were rerun after the final embed-URL setting was added; both passed. The validated custom Google embed URL persists through the admin editor.
- Route-specific titles and descriptions checked in the built HTML.
- Initial migration, upgrade migration and seed executed successfully in local PGlite/PostgreSQL with minimal Auth/Storage schema substitutes. Anonymous and non-admin content RLS, designated-admin membership, published Storage references, and rejection of inactive Storage references, and public access to a published About shop image passed. This is a local policy check, not a test of the live Supabase HTTP services.

Google map tile delivery is external and was not verified in this network-restricted environment; the suite stubs only the iframe boundary. The real production iframe source and directions URL use the supplied address.

The browser suite uses controlled Supabase responses; it does not prove real Auth, Storage, RLS or network delivery. It uses test-only accounts and photos. The WhatsApp, phone and directions URL formats were verified; no appointment was sent or phone call placed.

## Required live acceptance after connecting Supabase

1. Run migration and seed; create a designated admin using the README instructions.
2. Open `/admin` in a private browser: it must show login, never an editable dashboard.
3. Sign in with an ordinary account not present in `private.admin_users`: it must show “Admin access required.” Direct REST insert/update/delete requests with that account or the anon key must fail.
4. Sign in with the designated admin; create, edit, reorder, deactivate and delete a temporary service. Refresh the public page after each change to verify persistence.
5. Upload an approved photo, replace it, change its category, reorder it, mark inactive and verify it disappears publicly. Delete it and verify the row and associated Storage object are removed. Upload a text/SVG/oversized file and confirm validation rejects it.
6. As anon/non-admin, attempt upload/delete against both buckets: expect denial. Verify that an unreferenced/private image cannot receive a public signed URL. Mark a referenced image inactive; new anon signed-URL creation must fail. Previously issued signed URLs may remain valid for up to one hour.
7. Save hero, bridal, about, opening hours, contact, social links and review summary. Reload on a second device and verify the changes. Leave unknown data blank.
8. Sign out, reload `/admin` and verify the login screen. Revoke admin membership and verify that writes are denied immediately by the database.
9. Run `supabase/tests/rls.sql` in SQL Editor. This tests anon/non-admin content restrictions transactionally and rolls back its temporary data.
10. Deploy with the actual public origin. Confirm `robots.txt`, `sitemap.xml`, canonical/social URLs and all direct page URLs. Check the real Google Business Profile link, WhatsApp recipient, phone number and map destination before launch.

## Not claimed

No live Supabase project, real admin credentials, Cloudflare/GitHub access, final domain, real customer gallery, real shop photograph, independently verified review profile or actual salon footage was supplied. External deployment, real database CRUD/storage behavior and mobile-device performance measurements remain pending those inputs. No Lighthouse score or WCAG certification is claimed.


## 13 October 2026 architecture update

- Production build and TypeScript checking passed.
- Updated Playwright suite: **9 passed in 40.1 seconds**, with controlled Supabase responses. All eight widths pass, including the new policy pages. Confirms About/contact form are absent from the homepage, About navigation works with an active-page marker, footer policy navigation works, and a permitted testimonial can be published and displayed. Test quotes exist only in intercepted test responses.
- Existing cinema/skip, mobile menu, reduced motion, gallery/lightbox, admin CRUD/uploads/logout and unauthorised-admin checks remain passing.
- Google map is absent until the visitor explicitly loads it; the subsequent iframe source and WhatsApp form payloads passed.
- Actual desktop and mobile hero captures inspected after the ivory navigation refinement.
- Live Cloudflare deployment and Supabase validation are still pending credentials; these results do not claim deployment or legal compliance.


## Floating header and dedicated business pages — 13 October 2026

- Production build passed. Ten browser tests passed in 43.8 seconds using controlled backend responses.
- The expanded responsive test, now including Bridal and Consultation at all eight required widths, passed separately in 31.7 seconds.
- Verified new About map/contact layout; bridal service details; bridal consultation preselection; consultation WhatsApp recipient and message; client experiences appearing after the booking invitation. No message sent.
- Desktop hero, silk transition, About and Bridal captures inspected. Preview publishing uses the same validated static build. Supabase remains unconfigured for the private preview.

## Real client experiences and owner dashboard — 13 October 2026

- Production build passed; all ten Playwright frontend tests passed in 49.8 seconds.
- Empty testimonials now hide the homepage experience block. Approved quotes render in editorial cards; the review editor previews quotes and supports ordering and removal.
- Public Admin footer link removed; `/admin` retains authentication and allowlist checks. Added dashboard content counts and guarded against stale asynchronous authorization responses.
- Coderror Solutions credit links to the supplied domain and uses its original logo.
- Browser tests use intercepted Supabase responses. Live admin activation and real client quote publication remain pending backend configuration and approved content.

## 14 October 2026: enquiry flow and location update

- Production TypeScript/build passed, including a separate build with test-only Supabase variables to include and validate the full dashboard bundle.
- Reviewed existing mobile hero screenshot and the eager/responsive intro image source. No fresh browser visual check was available in this session; prior screenshots are not new verification.
- Updated automated browser cases for multiple service checkboxes, combined WhatsApp messages, preselection, and the three-image editor. These updated cases have not been executed in this session because the supported browser preview capability is unavailable.
- Manual launch acceptance: verify card category filtering, full-card enquiry navigation, multiple selection and WhatsApp delivery; upload all three actual shop images and test rotation/pause/reduced motion; verify homepage map position at mobile widths. Apply migration 004 to the real Supabase project before publishing slideshow uploads.
- No actual customer reviews or new shop photos were provided. No invented content added. No live Supabase writes or WhatsApp sends performed.

## Medium service cards and shared controls — 14 October 2026

- Added shared brand/media fields, five-review capacity, Home/About shop slideshow placement, and shared contact synchronization.
- Full dashboard and public builds checked with TypeScript. Browser QA remains unavailable this session; do not treat these changes as visually re-tested.
- Launch checks: apply migration 005; upload logo and each image; verify anonymous signed-image reads; update phone/address and verify every button/map; populate five approved quotes; check Home shows three and About five; test responsive medium cards and slideshow controls with real shop photos.

## Service collection, section order and footer credit correction

- Restored the earlier six-card desktop collection, with three columns on tablets and two on mobile; removed the cramped capped-width appearance introduced in the preceding revision.
- Homepage ending now reads: approved reviews → Your Time to Shine → Find Your Moment → footer.
- About Our Approach now uses deep burgundy with ivory and blush text between lighter sections.
- Fixed the actual footer credit defect: it was wrapped by the second span targeted by legacy `display:none` rules. It now has its own `.footer-attribution` container and explicit visible styling, with the requested “Designed by” wording and exact agency URL.
- Source assertions for section order/credit passed, and the production build passed. No new live-browser visual verification was available in this session. Existing backend/content prerequisites remain unchanged.

## Compact Gallery/Shop rhythm and final handover

- Homepage Gallery now shows four previews on ivory; Inside Pink Passion uses muted rose and a shorter slideshow. Full gallery retains all items and filters.
- About simplified to introduction/owner, burgundy approach, rose shop/visit section and approved reviews; repeated introductory slogan removed and image heights restrained.
- Footer DOM order is copyright, privacy/terms, then agency credit. Credit is aligned bottom right, including below legal links on smaller screens.
- Production build and source assertions passed. Fresh browser checks remain unavailable; MANUAL-SETUP.txt lists exact owner launch verification and Supabase/Cloudflare activation steps.

## 26 October: hero enquiry popup and modest card reduction
- Restored source version 8 and installed dependencies successfully.
- Popup appears once per tab session, after the final hero, with cancellation on
  leaving the hero before its delay. Uses the existing validated WhatsApp form.
- Browser UI check confirmed Skip Intro reaches the hero and opens the form.
  Screenshot revealed missing dialog centering; explicit auto margins/inset added.
- Fixed a default-content initialization error on insecure local preview hosts by
  using stable UUID-shaped service identifiers instead of crypto.randomUUID().
- The shared preview changed to another project during QA. Further close/reopen,
  mobile and final centering checks were not completed. Do not claim these passed.
- Production build checked. No WhatsApp message sent, and no live backend used.

## Hero popup and service card correction — 26 October 2026
Production build passed. Browser verified automatic opening after Skip Intro, Escape dismissal, and manual reopening with the hero Book Appointment button. Compact dialog and smaller six-column homepage service cards visually checked on desktop. Mobile CSS updated; device-level mobile testing remains outstanding. No WhatsApp message sent.

## 22 December 2026 — link, navigation and footer refinement
- Browser checked homepage footer at document end: no header overlap, dark footer reaches the bottom, no horizontal overflow at 1348px.
- Verified signature hover labels and Hair Care & Styling navigation to the correct filtered services route.
- Verified active navigation pill, no active underline and no computed underlined anchors on Services.
- Added two-column mobile service links below the wordmark, responsive footer columns and reduced-motion handling. Mobile device/browser viewport QA remains outstanding in this environment.
- Existing backend configuration requirements remain unchanged.

## Page-edge and corner contact fix
Matched html/body/root backgrounds to the dark footer and disabled vertical overscroll bounce. Kept normal content ivory. Removed the agency-credit arrow. Added an accessible fixed WhatsApp link using the globally editable number, with safe-area spacing and modal suppression. Production build passed; Mac trackpad overscroll needs confirmation on the affected device.


## Footer boundary correction — 2026-12-22
- Production build passed.
- Browser check: back-to-top control absent; WhatsApp remains visible.
- At bottom, footer ends at document height (within subpixel rounding); no trailing content area.
- At top after upward scrolling, intro starts at y=0; root and body use dark backgrounds and overscroll is disabled.
- Native macOS rubber-band behavior was not directly emulated.

## 22 December 2026 — Cloudflare backend
- Supabase was replaced by Cloudflare Pages Functions, D1 and KV. Supabase notes above are history.
- 30 checks passed against the real API with local D1/KV: login, logout, refused access without a login, cross-site blocking, editing, reordering, photo upload/serving/deletion.
- Mocked browser suite: all 17 tests pass (the screen-size test is now one per width) after updating them for the enquiry popup and the current About layout.
- Closing the enquiry popup no longer scrolls visitors back into the intro.
- Dependency audit: 0 known vulnerabilities after updating Vite, React Router and source-map-js.
