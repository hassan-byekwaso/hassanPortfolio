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

Agency contact details and external URLs are centralized in `src/config/siteConfig.js`. The confirmed values are `businessEmail: 'hassan00byekwaso@gmail.com'`, display `whatsappNumber: '0794290546'`, WhatsApp international number `254794290546`, and `phoneNumber: '0794290546'`. Update `socialLinks` and unconfirmed `projects` entries only when they have been verified. Live project URLs must only be added after they are verified. Project and service content are in `src/data/portfolioData.js`. Social links remain hidden while their values are empty.

Before publishing, supply or confirm:

- The official monitored business email address.
- The production domain, then configure canonical/share URLs, sitemap, and robots.
- The official WhatsApp and phone numbers.
- Approved live project and repository URLs.
- Optional verified social profiles and social-sharing image.

Email, WhatsApp, phone, and social links remain hidden until configured. Project cards do not represent independent R&D builds as commercial client deployments.

## Contact backend and email notifications

The contact API validates submissions, rate-limits requests, saves enquiries to MongoDB, and then sends a transactional notification through Brevo SMTP. The browser only calls the API; SMTP and MongoDB credentials must remain in server environment variables.

```bash
npm run server
```

Copy `.env.example` to `.env` and configure:

- `MONGODB_URI`
- `PORT`
- `SITE_URL`: exact frontend origin for Express CORS, including scheme (for example `https://portfolio.example`)
- `TRUST_PROXY`: set to `1` only when Express is reachable exclusively through exactly one trusted reverse proxy; leave `0` for direct access. Otherwise clients may spoof the forwarded address.
- `VITE_API_URL`: for a Render-hosted Express API, set this to the Render service origin only (for example `https://your-service.onrender.com`, without `/api`); leave it empty when frontend and API share an origin. This is a public URL, not a credential. Set the Render `SITE_URL` to the exact frontend origin so CORS allows the contact request.
- `CONTACT_FROM_EMAIL`: verified sender address in Brevo
- `CONTACT_TO_EMAIL`: notification recipient
- `SMTP_USER`: Brevo SMTP login
- `SMTP_PASS`: Brevo SMTP key

Set `VITE_CONTACT_ENDPOINT` to a Web3Forms, Formspree, or custom form endpoint when not using the existing `/api/contact` backend. Project enquiries include the active `lang` value (`en` or `fr`).

The server connects to `smtp-relay.brevo.com` on port `587` with STARTTLS. At startup it verifies SMTP connectivity and logs only a secret-free status/code. If SMTP is unavailable, the contact remains saved and the API reports that notification acceptance could not be confirmed. The frontend reuses an idempotency key for retries of the same form values. Retries reuse the saved contact; notification retries occur only for failures known to precede SMTP acceptance.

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

Set the production domain in metadata, sitemap, and robots before deployment. Review `PUBLICATION_CONTENT_INVENTORY.md` for the remaining owner-supplied items.

## Architecture

See `PROJECT_ARCHITECTURE.md` for folder responsibilities and integration boundaries.
