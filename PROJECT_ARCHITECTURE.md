# Project Architecture

## Frontend

- `src/components`: reusable presentation components
- `src/pages`: page-level views
- `src/layouts`: shared page layouts
- `src/data`: configurable portfolio, project, service, and contact data
- `src/hooks`: reusable React hooks
- `src/services`: frontend API adapters
- `src/styles`: shared style resources
- `src/assets`: source-controlled visual assets
- `public`: public SEO and downloadable assets

## Backend

- `server/index.js`: Express entry point
- `server/routes`: API route modules
- `server/models`: Mongoose contact and shared rate-limit schemas
- `server/services`: shared contact submission, SMTP notification, and MongoDB rate-limit logic
- `api/contact.js`: Vercel serverless contact endpoint using the shared services

The contact form submits to `/api/contact`. The API validates and rate-limits requests, persists the contact in MongoDB, and only then requests a Brevo SMTP notification. Idempotency state prevents duplicate contact records and suppresses retries when SMTP acceptance may already have occurred.

## Environment

Copy `.env.example` to `.env` and provide only the credentials you control. Never commit `.env` files or secrets.
