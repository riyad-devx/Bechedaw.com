# Bechedaw.com

Bechedaw.com is a community marketplace for buying and selling pre-owned goods. This repository contains the Next.js Client application.

## Client features

- Marketplace home page with responsive navigation and footer.
- Buyer and seller registration, login, and Better Auth sessions.
- Authenticated API requests using short-lived Better Auth JWTs.
- Seller approval gate and seller dashboard overview.
- Seller listing creation, editing, inventory, profile, sales, and purchase pages.
- Validated profile and listing image upload routes.

The Client uses the Express REST API at `http://localhost:5000` by default. The API URL is defined in `lib/server-api.ts`.

## Technology

- Next.js App Router and React
- TypeScript and Tailwind CSS
- Better Auth with the MongoDB adapter
- MongoDB Native Driver

## Local development

Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

The Client expects environment variables named `MONGODB_URI`, `BETTER_AUTH_URL`, and `IMGBB_API_KEY`. Google sign-in configuration uses `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Keep credentials in a local environment file and do not commit them.

Useful checks:

```bash
npm run typecheck
npm run build
```

## Project structure

- `app/` — routes, layouts, and upload/auth API handlers.
- `components/` — shared marketplace, authentication, and dashboard UI.
- `hooks/` — session-related React hooks.
- `lib/` — Better Auth configuration, API client, and validation helpers.

The backend is maintained separately from this Client repository.
