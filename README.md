# Hassan Byekwaso Portfolio

A personal portfolio for Hassan Byekwaso, qualified Web Designer & Developer. The project uses React, Vite, JavaScript, Tailwind CSS, and Lucide React.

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

Personal details and external URLs are centralized in `src/data/siteConfig.js`. Project and service content are in `src/data/portfolioData.js`.

Before publishing, review [PUBLICATION_CONTENT_INVENTORY.md](PUBLICATION_CONTENT_INVENTORY.md) and supply or confirm:

- The monitored professional email address.
- The production domain, then configure canonical/share URLs, sitemap, and robots.
- An approved CV/PDF to replace the public placeholder asset.
- Verified project status, descriptions, technologies, and optional live/repository URLs.
- Optional social profiles, WhatsApp number, profile photograph, and social-sharing image.

Generic social and WhatsApp links, unconfirmed location/availability claims, tool-stack claims, and placeholder CV links are not rendered. Project cards are labelled as concepts until verified project information and links are supplied.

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
