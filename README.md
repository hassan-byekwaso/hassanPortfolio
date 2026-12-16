# PixForge Technologies Website

Official agency website for PixForge Technologies: `Design. Develop. Deliver.` The project uses React, Vite, JavaScript, and Lucide React, with a shared Express/MongoDB contact backend.

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## Production build

```bash
npm run lint
npm run build
npm run preview
```

## Configuration

Agency contact details and external URLs are centralized in `src/config/siteConfig.js`: `pixforgetechnologies@gmail.com`, display phone and WhatsApp `0773030799`, WhatsApp destination `254773030799`, and telephone destination `+254773030799`. The current production URL is `https://hassan-portfolio-liart.vercel.app/`; update canonical metadata and sitemap after assigning a new production domain. Update `socialLinks` and unconfirmed `projects` entries only when they have been verified. Live project URLs must only be added after they are verified. Project and service content are in `src/data/portfolioData.js`. Social links remain hidden while their values are empty.

Before publishing, supply or confirm:

- Set the deployment's `CONTACT_TO_EMAIL` to `pixforgetechnologies@gmail.com` and confirm that address receives contact notifications. Keep `CONTACT_FROM_EMAIL` set to a sender verified by Brevo.
- After selecting and assigning the new production domain, update the canonical/share URLs and the sitemap and robots URLs.
- The contact APIs allow the current PixForge origin `https://pixforge-technologies.vercel.app` and the previous Vercel origin. If the production hostname changes, add its exact origin to the deployment's `SITE_URL` value.
- Approved live project and repository URLs.
- Optional verified social profiles and social-sharing image.

Email, WhatsApp, phone, and social links remain hidden until configured. Project cards do not represent independent R&D builds as commercial client deployments.

## Contact backend and email notifications

The contact API validates submissions, rate-limits requests, saves enquiries to MongoDB, and then sends a transactional notification through Brevo's v3 REST API over HTTPS. Nodemailer SMTP remains a fallback when `BREVO_API_KEY` is unset. The browser only calls the API; Brevo, SMTP, and MongoDB credentials must remain in server environment variables.

```bash
npm run server
```

Copy `.env.example` to `.env` and configure:

- `MONGODB_URI`
- `PORT`
- `SITE_URL`: comma-separated exact frontend origins for Express CORS (for example `https://your-site.vercel.app,http://localhost:5173`). `ALLOWED_ORIGINS` may optionally add more origins.
- `TRUST_PROXY`: set to `1` only when Express is reachable exclusively through exactly one trusted reverse proxy; leave `0` for direct access. Otherwise clients may spoof the forwarded address.
- `VITE_API_URL`: for a Render-hosted Express API, set this to the Render service origin only (for example `https://your-service.onrender.com`, without `/api`); leave it empty when frontend and API share an origin. This is a public URL, not a credential. Set the Render `SITE_URL` to the exact frontend origin so CORS allows the contact request.
- `CONTACT_FROM_EMAIL`: verified sender address in Brevo
- `CONTACT_TO_EMAIL`: notification recipient
- `BREVO_API_KEY`: preferred Brevo v3 REST API key; when configured, notifications use HTTPS and startup skips SMTP verification
- `SMTP_USER`: Brevo SMTP login
- `SMTP_PASS`: Brevo SMTP key, used only when `BREVO_API_KEY` is unset

Set `VITE_CONTACT_ENDPOINT` to a Web3Forms, Formspree, or custom form endpoint when not using the existing `/api/contact` backend. Project enquiries include the active `lang` value (`en` or `fr`).

When `BREVO_API_KEY` is configured, notifications are sent to `https://api.brevo.com/v3/smtp/email`; non-success responses are logged without exposing the API key and returned through the existing retryable notification flow. Without the API key, the server connects to `smtp-relay.brevo.com` on port `587` with STARTTLS and verifies SMTP connectivity at startup. If notification delivery is unavailable, the contact remains saved and the API reports that acceptance could not be confirmed. The frontend reuses an idempotency key for retries of the same form values, so retries reuse the saved contact instead of duplicating it.

When using Render for the API with Vite locally, set `VITE_API_URL` in the frontend `.env` to the Render origin and restart the Vite server. Without it, the browser requests `/api/contact` from port 5173 and the development proxy targets `localhost:5000`.

Both Express and the Vercel function use a shared MongoDB-backed limit of five contact requests per client IP per 15-minute window. The limiter hashes client addresses and fails closed if MongoDB is unavailable. Vercel requests use its provider-supplied `x-vercel-forwarded-for` header, not the general `x-forwarded-for` header. MongoDB must allow the app to create the contact idempotency and limiter indexes; the limiter collection uses a TTL index for expiry. For Atlas, configure network access for the deployed runtime using an appropriate static egress/private-network setup rather than opening access broadly.

For deployment, set these values in the hosting provider's server-side environment configuration. Never use a `VITE_` prefix for credentials. Brevo must have the sender address verified before production email delivery.

## Deployment

### GitHub

```bash
git init
git add .
git commit -m "Create professional portfolio"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

### Vercel

Import the GitHub repository in Vercel, select the Vite framework preset, and use:

- Build command: `npm run build`
- Output directory: `dist`

The current production URL is `https://hassan-portfolio-liart.vercel.app/`. Review `PUBLICATION_CONTENT_INVENTORY.md` for remaining owner-supplied items and update metadata, sitemap, robots, and the API's `SITE_URL` when the new production domain is selected.

## Architecture

See `PROJECT_ARCHITECTURE.md` for folder responsibilities and integration boundaries.
