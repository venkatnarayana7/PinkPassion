Start with `MANUAL-SETUP.txt` for the complete numbered owner setup and launch checklist.

# Pink Passion Beauty Parlour

Complete React + Vite + TypeScript website, with a GSAP cinematic opening and a small Supabase admin. Hosting target: **Cloudflare Pages**. No application server, paid CMS, booking service or paid infrastructure is required.

## This reference refinement update

The opening, hero, contact/map/form, CTA signature, footer, About photo placement and story film have been refined. Services, bridal content, gallery and review functionality stay as before.

**October UI update:** the homepage now contains the cinematic hero, services, trust strip, bridal, gallery, approved testimonials/review summary and final CTA. About is at `/about`; the map and appointment/query form are at `/contact`. Footer policy pages are `/privacy` and `/terms`.

**Reviews upgrade:** run `supabase/migrations/003_approved_testimonials.sql` once after existing migrations before publishing testimonials. Admin → Reviews supports up to three authentic, permission-approved quotes with optional source URLs. The default contains no invented customer feedback.

**Existing installation:** deploy this source and run `supabase/migrations/002_about_photo_and_hero.sql` once in Supabase SQL Editor. Do not rerun the initial migration or reset your database. The upgrade adds support for the About shop image and upgrades only the original default hero path; custom uploaded images and other saved business content remain intact.

The contact form has Appointment and Query modes. It validates fields and opens the configured WhatsApp number with a readable, URL-encoded message. It does **not** send automatically or confirm an appointment. The visitor presses Send in WhatsApp; the salon confirms availability there. No submission database or messaging server is needed.

The contact card embeds a real Google Maps iframe using the editable business address. For an exact verified pin, paste the Google Maps Share → Embed map iframe **src URL only** into Business → Google Maps embed URL. Only Google Maps HTTPS hosts are accepted. If empty, the address-based embed is used. Map delivery requires internet access and depends on Google; full-map/directions links remain available. Check the pin against the actual premises before launch. No invented coordinates or static illustrated map are used.

The About editor now includes a shop-image upload and alt-text field. Upload the actual shop photograph here; none was supplied for this update. Until then, the existing facial-care editorial image remains. There is no fabricated shop interior presented as the real premises.

“Watch Our Story” and the About film button open a locally hosted, 16.625-second, 1280×720 H.264 editorial film (approximately 1 MB). It uses animated editorial stills and dissolves, not real salon footage. It has no audio, no background autoplay, native playback controls and a visual-description track. The film is only mounted/requested when opened. Its provenance is in `public/videos/credits.json`.

The revised hero is a generated floral beauty portrait guided by the supplied reference. The original service-card imagery remains unchanged.

## What is included

- One continuous 600svh introduction: logo → typography/silk → masked portrait → hero → ivory transition → navigation. Uses a single sticky viewport and scrubbed GSAP timeline. After the intro, all pages scroll normally. Mobile has fewer decorative layers; reduced-motion visitors see the final hero immediately. “Skip intro” is available.
- Home, Services, Bridal, Gallery, About, Contact and protected `/admin` routes.
- WhatsApp booking, telephone links, plus-code Google Maps directions, service category filters, approved-photo gallery with keyboard/lightbox/swipe controls, a short editorial beauty film.
- Business/hero/bridal/about/review editors, service CRUD/reordering/publishing, gallery upload/replacement/deletion/reordering/publishing, session login/logout.
- Private Supabase storage, published-only public reads, explicit admin membership, image validation/re-encoding, upload progress, no service-role key in the browser.
- Local WOFF2 fonts, compressed editorial WebPs, below-fold lazy loading, admin code splitting, static metadata for public routes, generated sitemap/robots, LocalBusiness JSON-LD and security headers.

## 1. Local setup

Use Node.js **22.12+** (Node 24 also works).

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL Vite prints. Without Supabase variables, the public site uses the supplied business details and service catalog; the admin explains how to connect the backend. No fake login or localStorage CMS is used.

## 2. Create and secure Supabase

1. Create a free Supabase project.
2. In **SQL Editor**, run `supabase/migrations/001_initial.sql` once, then run `supabase/seed.sql` and `supabase/migrations/002_about_photo_and_hero.sql`, followed by `supabase/migrations/003_approved_testimonials.sql`. The migration creates the four public content tables, a private admin membership table, functions, indexes, RLS policies and two private image buckets.
3. In **Authentication → Providers → Email**, disable public signups. Password login is the only public auth flow implemented. Use a strong unique admin password and keep it private.
4. In **Authentication → Users**, create the administrator and confirm their email. Copy the UUID from that user's record.
5. In SQL Editor, designate that specific account (replace the UUID before running):

```sql
insert into private.admin_users (user_id)
values ('REPLACE-WITH-ACTUAL-AUTH-USER-UUID');
```

Only users listed here can write. Merely being authenticated or modifying user metadata does **not** grant admin access. To revoke access:

```sql
delete from private.admin_users
where user_id = 'REPLACE-WITH-ACTUAL-AUTH-USER-UUID';
```

6. Set the local `.env` values from the Supabase project API settings:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLIC-ANON-OR-PUBLISHABLE-KEY
```

The public/anon key is intentionally a browser key protected by RLS. **Never use a service-role or secret key here.** `.env` is ignored by Git.

7. Restart Vite. Open `/admin`, sign in and publish your edits.

If login works but access is denied, check the private admin membership UUID. If uploads fail, confirm both buckets and all storage policies were created. If content fails to load, check that both SQL files ran successfully. The dashboard displays backend errors rather than silently pretending to save.

## 3. Content and assets

The phone, address, 19-service list, rating 4.5 and 99 Google reviews were supplied by the owner. The rating has **not** been independently verified. No fabricated reviews, customer identities, awards, years of experience, prices, hours or social profiles are included.

The exact Google Business Profile URL was not supplied. The review link is hidden until that URL is entered under **Reviews**. Directions use the supplied plus code. Unknown hours display “Please call to confirm opening hours.” Social links remain hidden until supplied.

The supplied project images are AI-generated **editorial illustrations**, not claimed photographs of the salon, clients or actual work. Provenance is in `public/images/credits.json`. The actual-work gallery starts empty and displays an intentional empty state. Upload your approved salon photos in **Gallery**; do not label illustrative images as actual customer work.

“Watch Our Story” opens the editorial montage described above. Actual salon footage was not provided.

Uploaded JPEG/PNG/WebP files must be under 12 MB and 40 megapixels. The browser checks file signatures, decodes and re-encodes to WebP, strips source metadata, and scales the longest edge to at most 1800px. The server buckets enforce WebP MIME and a 5 MB maximum. SVG/HTML/executable uploads are not accepted. Only designated admins may upload. Signed URLs last one hour; unpublished images cannot receive new public signed URLs. Previously issued signed URLs can remain usable until expiry.

If an image is uploaded but its form is abandoned, or replaced, the old unreferenced object stays private. Periodically delete unreferenced assets in Supabase Storage. Deleting a gallery/service item attempts to delete its associated upload and reports cleanup failures. Avoid manually sharing the same uploaded object between separate records if you intend to delete either record.

All edit fields render as text through React; there is no HTML editor or `dangerouslySetInnerHTML`. Link fields permit HTTPS and asset paths are validated. Blank prices are not shown.

## 4. GitHub and Cloudflare Pages

The repository is ready for your own GitHub account. Create an empty GitHub repository and push the files:

```bash
git init
git add .
git commit -m "Build Pink Passion website"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

In Cloudflare:

1. **Workers & Pages → Create application → Pages → Import an existing Git repository**.
2. Connect the GitHub repository and select `main`.
3. Framework: Vite. Build command: `npm run build`. Output directory: `dist`. Root directory: repository root.
4. Add `NODE_VERSION=22`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in Pages environment variables. Add them separately for Preview if preview admin access is needed.
5. Set `VITE_SITE_URL` to the exact public HTTPS origin, e.g. your actual Pages or custom domain (no trailing slash/path). If omitted, Cloudflare's `CF_PAGES_URL` is used during the build. This produces the real canonical, social-image and sitemap URLs. A local build without an origin deliberately does not invent a domain.
6. Deploy. In Supabase Auth URL configuration, set the Site URL to the same origin.
7. Add your custom domain in Cloudflare Pages if desired, update `VITE_SITE_URL`, and rebuild.

There are static HTML entry files with route-specific metadata for each public page. Cloudflare Pages' built-in SPA fallback handles remaining routes. No `_redirects` wildcard is necessary. `_headers` supplies security headers and long-lived caching for hashed JS/CSS/fonts. If you use a custom Supabase domain, update the `connect-src` and `img-src` allowlists in `public/_headers`.

Business content updates go live on the next page load without rebuilding. After changing business identity/location or the canonical domain, update the static SEO copy in `scripts/seo.mjs` and rebuild so no-JavaScript crawlers receive current details. Client JSON-LD also reflects current database business information.

Official setup references:

- https://developers.cloudflare.com/pages/framework-guides/deploy-a-vite3-project/
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/security/access-control

## 5. Validation

```bash
npm install
npm run build
npx playwright install chromium
npm test
```

`npm test` starts a separate Vite instance on port 5174 with a test-only Supabase hostname and intercepted browser responses. It checks responsive overflow at all eight requested widths, cinematic states, navigation, reduced motion, video playback, gallery filtering/lightbox, contact targets, admin login/unauthorized access, service CRUD/reordering, image upload/deletion, content save and logout. **These tests verify frontend behavior, not real Supabase RLS or production auth.** No test API is bundled in the public app.

`TESTING.md` records which checks were actually executed. Before launch, perform the live acceptance checks there with your configured Supabase project. Run `supabase/tests/rls.sql` in SQL Editor to check anonymous and non-admin restrictions. It rolls its test changes back.

## Project map

```
src/
  components/    CinematicIntro, Navbar, shared UI, Gallery/lightbox, page sections
  admin/         Protected dashboard, login, content and media managers
  lib/           Supabase client, content loading, defaults, upload validation, types
  App.tsx        Public and admin routing
  styles.css     Responsive design, cinematic layers and reduced motion
supabase/
  migrations/001_initial.sql
  migrations/002_about_photo_and_hero.sql
  migrations/003_approved_testimonials.sql
  seed.sql
  tests/rls.sql
scripts/seo.mjs  Build-time route metadata, sitemap and robots
public/images/  Optimized editorial assets and provenance
tests/          Playwright interaction checks
```

## Launch dependencies

The repository can be built now. Real admin persistence and authentication require your Supabase project, migration and admin user. Publishing requires access to your GitHub/Cloudflare account. This delivery does not provision external accounts or claim a live deployment.


## Privacy and terms: launch review

The policy pages describe the implemented site, not a legal-compliance certification. Appointment entries are held only in page/form state and transferred in a WhatsApp URL when the visitor continues; the visitor then chooses whether to send the message. No enquiry database is introduced. Google Maps is opt-in per page visit; no third-party map iframe is requested until the visitor loads it. Admin sessions use Supabase browser storage. Fonts and the editorial film are local; no visitor analytics or advertising scripts have been added.

Before the final public launch, the owner and an Indian legal adviser should confirm the business/legal operator identity and privacy contact, actual WhatsApp record-retention and deletion practices, provider/hosting logging and processing locations, processes for rights/grievance requests and children, customer photo/testimonial permissions, and any real booking/deposit/refund terms. Amend the policy copy to match those confirmed practices. Do not promise a retention period or cancellation fee until established. Revisit privacy notices before adding analytics, payments, marketing, enquiry storage or other integrations.

Official reference consulted on 13 October 2026: MeitY, Digital Personal Data Protection Rules 2025, G.S.R. 846(E), including phased commencement and the plain-language notice requirements: https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf . The site does not claim every provision is already in force or that policy text alone satisfies compliance.


## Latest design refinement — 13 October 2026

The navigation now floats in a rounded translucent frame, with light text over dark hero imagery and dark text over ivory pages. The homepage ends with the booking invitation followed by client experiences. About has its own editorial layout, care philosophy and visit/map section; Bridal has its own full-height visual, service details and three-step planning guide. `/consultation` opens the existing WhatsApp form in consultation mode; bridal links preselect Bridal Services. The form prepares a message and never sends it automatically. The first six screenfuls retain a single scroll-controlled story with staggered typography and separate silk movements.

The private review Site is a deployment of the built static assets. The supplied source project remains ready for Cloudflare Pages and Supabase setup as documented above.

## Owner access and authentic client experiences

Bookmark `/admin` on your own domain; there is deliberately no public footer login link. The route still requires Supabase authentication and explicit admin membership. The dashboard shows published content counts and supports review previews, ordering, removal, and consent confirmation. Until real approved customer quotes are saved, the homepage client-experience block is hidden. Aggregate rating remains separate. Never use test fixture quotes as business content.

The footer credit links to https://coderrorsolutions.in and uses the logo asset retrieved from that site's `/logo.png` (JPEG content, stored as `public/images/coderror-logo.jpg`). Replace this file if the agency supplies a preferred logo version.

## 14 October: owner, location and multi-service enquiries

Run `supabase/migrations/004_owner_and_shop_slideshow.sql` after migration 003. It records the supplied owner/contact details and allows published About slideshow images to be read under the existing storage policy. The dashboard About editor supports three images and individual alt descriptions; unfilled slots are hidden. Upload real shop photos rather than stock photos of an unrelated salon. Slideshow controls pause on focus, respect reduced motion and stop advancing in hidden tabs.

Home category cards open filtered services. Each named service and its arrow open the consultation form immediately with that service selected. Customers can add multiple services to one WhatsApp enquiry. A booking remains subject to availability and direct confirmation. The homepage location invitation sits after the gallery and before the final booking banner; approved reviews retain their position after that banner.

## Shared media and content controls

Apply `supabase/migrations/005_shared_media_and_five_reviews.sql` after 004. It permits up to five approved quotes and grants public read access only to media/logo uploads referenced by published settings. Home displays the first three quotes; About displays up to five. No invented quotes are included.

Admin → Images controls the six homepage category images, About introduction image, and booking banner. Empty values fall back to the existing imagery. Hero, Bridal, Gallery, individual Services, and About shop photos retain their dedicated editors. Business → Brand logo updates header, footer, owner dashboard and opening intro together. Removing the upload restores the lotus.

Business contact fields are shared by all rendered pages. Changing Phone synchronizes WhatsApp (Indian country code is added for ten-digit numbers); edit WhatsApp afterwards only if it is different. Changing Address regenerates the directions link and clears the previous custom embed so the map follows the new address. Optional Instagram, Facebook and YouTube icons display after valid real profile URLs are saved. No social profiles were invented.

Production activation still requires your Supabase project URL, public anon key, migrations and an allowlisted owner account. Never put a service-role key in this project. Real shop photos and approved customer quotes must be supplied before those sections can show authentic business content.
