# Pink Passion: start here

Live website: https://pinkpassion.pages.dev
Admin: https://pinkpassion.pages.dev/admin (deliberately not linked from the website)

Pushing to `main` on GitHub publishes the website automatically.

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

Before launch, follow the checklist in `MANUAL-SETUP.txt`. WhatsApp forms prepare a message that the visitor must send. They do not reserve an appointment.
