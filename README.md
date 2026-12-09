# frictionconsulting.com

Astro static site deployed on Vercel, with three small serverless functions in `api/`.

- `api/contact.js` emails free-call requests (via Resend) to `NOTIFY_EMAIL`.
- `api/recommend.js` emails a new recommendation with a signed approval link. Nothing is stored.
- `api/approve.js` shows a confirmation page (GET) and, on confirm (POST), commits the recommendation
  as `src/content/recommendations/rec-*.json`. Vercel rebuilds and the homepage shows it, newest first.

## Environment variables (Vercel → Settings → Environment Variables)

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key (domain frictionconsulting.com verified) |
| `GITHUB_TOKEN` | Fine-grained token, this repo only, Contents: read and write |
| `SIGNING_SECRET` | Random string used to sign approval links |
| `NOTIFY_EMAIL` | Optional. Defaults to michael@frictionconsulting.com |
| `FROM_EMAIL` | Optional. Defaults to `Friction Consulting <website@frictionconsulting.com>` |

To remove a published recommendation, delete its JSON file and push.

## Commands

`npm run dev` · `npm run build` · `npm test`
