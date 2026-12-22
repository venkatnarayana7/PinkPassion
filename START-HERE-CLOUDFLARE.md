# Pink Passion — final Cloudflare handover

This package contains the complete editable React/TypeScript source, admin dashboard, local images/video/fonts, database migrations, RLS policies, and setup instructions. It includes the latest footer spacing fix, removal of the back-to-top arrow, dark page-edge background, and floating WhatsApp button.

## Start here

1. Extract this ZIP and open the `pink-passion` folder.
2. Follow `MANUAL-SETUP.txt` section 2 to create Supabase, apply SQL in the specified order, create the owner login, and allowlist the owner UUID.
3. Copy `.env.example` to `.env`; fill in your Supabase URL, public anon key and final HTTPS website origin. Never use a service-role key.
4. With Node.js 22 installed, run `npm ci`, then `npm run build`.
5. Deploy using ONE method below.

## Option A: GitHub + Cloudflare Pages

Upload the extracted project contents to your repository (not this ZIP). Exclude `.env`, `node_modules` and `dist`. Connect it to Cloudflare Pages. Build command: `npm run build`. Output: `dist`. Set `NODE_VERSION=22`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SITE_URL` in the build environment before deploying. If the repository contains a wrapping folder, set that folder as the build root.

## Option B: local build + Pages Direct Upload

After steps 1–4, upload only the generated `dist` folder through Cloudflare Pages Direct Upload, or zip the CONTENTS of `dist` with `index.html` at the ZIP root. Do not upload this source archive directly as a static website.

Alternatively run `npx wrangler pages deploy dist` from the project folder and follow the Cloudflare login/project prompts. Direct Upload uses already-built files: dashboard environment variables do not retrofit Supabase settings into them. Change local `.env`, rebuild and upload again whenever these settings change.

Cloudflare reference: https://developers.cloudflare.com/pages/get-started/direct-upload/

## Owner dashboard

Open `https://YOUR-DOMAIN/admin`. There is intentionally no footer admin link. Admin code is included; authentication, saving and uploads require your actual configured Supabase project. No owner account or password is bundled. Set the Supabase Auth Site URL to the final domain. The public website uses default content until your saved content is available.

## Before launch

Follow the launch checklist in `MANUAL-SETUP.txt`. Test login/logout, editing, upload/delete, and non-admin rejection with your real backend. Add real shop photographs, approved reviews and social links through admin. Confirm phone, map, opening hours and policy wording. WhatsApp forms prepare a message; the visitor must send it in WhatsApp. They do not reserve an appointment automatically.

`TESTING.md` records verification and limitations. No external account provisioning or live Supabase integration testing is claimed. Dependencies and compiled output are intentionally excluded from this source ZIP; `npm ci` and `npm run build` generate them for your configuration.
