# Mi recibida — Lic. Florencia Olivares

One-page graduation invitation: event details, Spotify song, WhatsApp RSVP and a public guestbook.

- **Public page** `/` — hero with grad-cap animation, the two events, song, guestbook, RSVP buttons.
- **Admin** `/admin.html` — password login to review and delete guestbook messages.

## Stack

Cloudflare Workers (static assets + `/api/*`) and D1 (SQLite). Plain HTML/CSS/JS, self-hosted fonts.

```
src/domain.ts    guestbook validation and text cleanup (pure)
src/auth.ts      signed admin session cookie, constant-time password check
src/worker.ts    HTTP routes
public/          static site (index, admin, fonts, images)
migrations/      D1 schema
source-assets/   original photos and design references (not served)
```

## Local development

```sh
npm install
cp .dev.vars.example .dev.vars   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                      # migrates local D1 and starts wrangler
npm test
```

## Deploy

Production runs on **Cloudflare Pages** (classic) at https://recibida-flor.pages.dev. The Worker in `src/worker.ts` is bundled as Pages advanced-mode `_worker.js`; config lives in `pages/wrangler.jsonc`.

```sh
npm run db:migrate:remote   # apply new migrations to the shared D1 database
npm run deploy:pages        # build pages/dist and deploy to the production branch (main)
# secrets (once): cd pages && npx wrangler pages secret put ADMIN_PASSWORD --project-name recibida-flor
#                 cd pages && npx wrangler pages secret put SESSION_SECRET --project-name recibida-flor
```

Secrets take effect on the next deployment. The root `wrangler.jsonc` still deploys the same code as a Worker (`npm run deploy`, `*.workers.dev`); it shares the D1 database.

## Notes

- Abuse protection: hidden honeypot field, per-IP throttle (30 posts / 10 min), salted IP hashes only.
- Messages are rendered with `textContent`; names up to 60 and messages up to 600 characters.
- The hero cutouts were produced from the original photos with macOS Vision foreground masking.
