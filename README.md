Start with `MANUAL-SETUP.txt` for the complete numbered owner setup and launch checklist.

# Pink Passion Beauty Parlour

Complete React + Vite + TypeScript website, with a GSAP cinematic opening and a small admin. Everything runs on **Cloudflare Pages**, D1 and KV. No separate server, paid CMS, booking service or paid infrastructure is required.

## This reference refinement update

The opening, hero, contact/map/form, CTA signature, footer, About photo placement and story film have been refined. Services, bridal content, gallery and review functionality stay as before.

**October UI update:** the homepage now contains the cinematic hero, services, trust strip, bridal, gallery, approved testimonials/review summary and final CTA. About is at `/about`; the map and appointment/query form are at `/contact`. Footer policy pages are `/privacy` and `/terms`.

**Reviews:** Admin → Reviews supports up to five authentic, permission-approved quotes with optional source URLs. The default contains no invented customer feedback.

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
- Private owner login, published-only public content, image validation/re-encoding and upload progress. No secrets in the browser.
- Local WOFF2 fonts, compressed editorial WebPs, below-fold lazy loading, admin code splitting, static metadata for public routes, generated sitemap/robots, LocalBusiness JSON-LD and security headers.

## 1. Local setup

Use Node.js **22.12+** (Node 24 also works).

```bash
npm install
npm run dev
```

`npm run dev` shows the public site with its built-in content. To run the admin too, use a local database that is separate from the live one:

```bash
npx wrangler d1 migrations apply pinkpassion --local
node scripts/create-owner.mjs local-owner ../LOCAL-LOGIN.txt --local
npm run dev:cloudflare
```

## 2. Admin and database

The website, admin login, content and photos all run on Cloudflare. There is no Supabase.

- `functions/api/[[path]].ts` is the API for login, content and photos.
- D1 database `pinkpassion` holds the owner login, services, gallery and page content.
- KV namespace `pinkpassion-media` holds uploaded photos.
- `wrangler.toml` connects both to the `pinkpassion` Pages project. Its IDs are not secrets.

Run these from this folder after `npx wrangler login`. The database step is only needed when `migrations/` has a new file:

```bash
npx wrangler d1 migrations apply pinkpassion --remote
node scripts/create-owner.mjs pinkpassion-owner ../ADMIN-LOGIN.txt
```

The second command creates the owner login, or resets a lost password and signs out every device. It writes the new password to that private file and stores only a salted hash. Never commit the file.

## 3. Content and assets

The phone, address, 19-service list, rating 4.5 and 99 Google reviews were supplied by the owner. The rating has **not** been independently verified. No fabricated reviews, customer identities, awards, years of experience, prices, hours or social profiles are included.

The exact Google Business Profile URL was not supplied. The review link is hidden until that URL is entered under **Reviews**. Directions use the supplied plus code. Unknown hours display “Please call to confirm opening hours.” Social links remain hidden until supplied.

The supplied project images are AI-generated **editorial illustrations**, not claimed photographs of the salon, clients or actual work. Provenance is in `public/images/credits.json`. The actual-work gallery starts empty and displays an intentional empty state. Upload your approved salon photos in **Gallery**; do not label illustrative images as actual customer work.

“Watch Our Story” opens the editorial montage described above. Actual salon footage was not provided.

Uploaded JPEG/PNG/WebP files must be under 12 MB and 40 megapixels. The browser checks file signatures, decodes and re-encodes to WebP, strips source metadata, and scales the longest edge to at most 1800px. The server accepts only WebP up to 5 MB, and only from the signed-in owner. Photo addresses are random and cannot be listed, but anyone who already has one can open it until the photo is deleted, and for up to a day afterwards from a cache.

If an image is replaced or its form is abandoned, the old file stays in KV. Deleting a gallery/service item also deletes its photo. Do not share one uploaded photo between records if you intend to delete either.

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
4. Set `NODE_VERSION=22`. Database and photo storage come from `wrangler.toml`.
5. Set `VITE_SITE_URL` to the exact public HTTPS origin, e.g. your actual Pages or custom domain (no trailing slash/path). If omitted, Cloudflare's `CF_PAGES_URL` is used during the build. This produces the real canonical, social-image and sitemap URLs. A local build without an origin deliberately does not invent a domain.
6. Deploy.
7. Add your custom domain in Cloudflare Pages if desired, update `VITE_SITE_URL`, and rebuild.

There are static HTML entry files with route-specific metadata for each public page. Cloudflare Pages' built-in SPA fallback handles remaining routes. No `_redirects` wildcard is necessary. `_headers` supplies security headers and long-lived caching for hashed JS/CSS/fonts.

Business content updates go live on the next page load without rebuilding. After changing business identity/location or the canonical domain, update the static SEO copy in `scripts/seo.mjs` and rebuild so no-JavaScript crawlers receive current details. Client JSON-LD also reflects current database business information.

Official setup references:

- https://developers.cloudflare.com/pages/framework-guides/deploy-a-vite3-project/
- https://developers.cloudflare.com/pages/functions/bindings/

## 5. Validation

```bash
npm install
npm run build
npx playwright install chromium
npm test
```

`npm test` starts a separate Vite instance on port 5174 with intercepted API responses. It checks responsive overflow at all eight requested widths, cinematic states, navigation, reduced motion, video playback, gallery filtering/lightbox, contact targets, admin login/wrong password, service CRUD/reordering, image upload/deletion, content save and logout. **These tests verify frontend behavior, not the API in `functions/`.** Use `npm run dev:cloudflare` to check that.

`TESTING.md` records which checks were actually executed.

## Project map

```
src/
  components/    CinematicIntro, Navbar, shared UI, Gallery/lightbox, page sections
  admin/         Protected dashboard, login, content and media managers
  lib/           API client, content loading, defaults, upload validation, types
  App.tsx        Public and admin routing
  styles.css     Responsive design, cinematic layers and reduced motion
functions/api/   Login, content and photo API
migrations/      D1 database schema and starting services
scripts/create-owner.mjs  Create or reset the owner login
scripts/seo.mjs  Build-time route metadata, sitemap and robots
public/images/  Optimized editorial assets and provenance
tests/          Playwright interaction checks
```

## Privacy and terms: launch review

The policy pages describe the implemented site, not a legal-compliance certification. Appointment entries are held only in page/form state and transferred in a WhatsApp URL when the visitor continues; the visitor then chooses whether to send the message. No enquiry database is introduced. Google Maps is opt-in per page visit; no third-party map iframe is requested until the visitor loads it. Admin sessions use a secure, HttpOnly cookie. Fonts and the editorial film are local; no visitor analytics or advertising scripts have been added.

Before the final public launch, the owner and an Indian legal adviser should confirm the business/legal operator identity and privacy contact, actual WhatsApp record-retention and deletion practices, provider/hosting logging and processing locations, processes for rights/grievance requests and children, customer photo/testimonial permissions, and any real booking/deposit/refund terms. Amend the policy copy to match those confirmed practices. Do not promise a retention period or cancellation fee until established. Revisit privacy notices before adding analytics, payments, marketing, enquiry storage or other integrations.

Official reference consulted on 13 October 2026: MeitY, Digital Personal Data Protection Rules 2025, G.S.R. 846(E), including phased commencement and the plain-language notice requirements: https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf . The site does not claim every provision is already in force or that policy text alone satisfies compliance.


## Latest design refinement — 13 October 2026

The navigation now floats in a rounded translucent frame, with light text over dark hero imagery and dark text over ivory pages. The homepage ends with the booking invitation followed by client experiences. About has its own editorial layout, care philosophy and visit/map section; Bridal has its own full-height visual, service details and three-step planning guide. `/consultation` opens the existing WhatsApp form in consultation mode; bridal links preselect Bridal Services. The form prepares a message and never sends it automatically. The first six screenfuls retain a single scroll-controlled story with staggered typography and separate silk movements.

## Owner access and authentic client experiences

Bookmark `/admin` on your own domain; there is deliberately no public footer login link. The route requires the owner login. The dashboard shows published content counts and supports review previews, ordering, removal, and consent confirmation. Until real approved customer quotes are saved, the homepage client-experience block is hidden. Aggregate rating remains separate. Never use test fixture quotes as business content.

The footer credit links to https://coderrorsolutions.in and uses the logo asset retrieved from that site's `/logo.png` (JPEG content, stored as `public/images/coderror-logo.jpg`). Replace this file if the agency supplies a preferred logo version.

## 14 October: owner, location and multi-service enquiries

The dashboard About editor supports three images and individual alt descriptions; unfilled slots are hidden. Upload real shop photos rather than stock photos of an unrelated salon. Slideshow controls pause on focus, respect reduced motion and stop advancing in hidden tabs.

Home category cards open filtered services. Each named service and its arrow open the consultation form immediately with that service selected. Customers can add multiple services to one WhatsApp enquiry. A booking remains subject to availability and direct confirmation. The homepage location invitation sits after the gallery and before the final booking banner; approved reviews retain their position after that banner.

## Shared media and content controls

Home displays the first three quotes; About displays up to five. No invented quotes are included.

Admin → Images controls the six homepage category images, About introduction image, and booking banner. Empty values fall back to the existing imagery. Hero, Bridal, Gallery, individual Services, and About shop photos retain their dedicated editors. Business → Brand logo updates header, footer, owner dashboard and opening intro together. Removing the upload restores the lotus.

Business contact fields are shared by all rendered pages. Changing Phone synchronizes WhatsApp (Indian country code is added for ten-digit numbers); edit WhatsApp afterwards only if it is different. Changing Address regenerates the directions link and clears the previous custom embed so the map follows the new address. Optional Instagram, Facebook and YouTube icons display after valid real profile URLs are saved. No social profiles were invented.

Real shop photos and approved customer quotes must be supplied before those sections can show authentic business content.
