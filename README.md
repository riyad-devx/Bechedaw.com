# Bechedaw.com

Bechedaw.com is a community marketplace for buying and selling pre-owned goods. This repository contains the Next.js Client application.

## Client features

- Marketplace home page with responsive navigation and footer.
- Buyer and seller registration, login, and Better Auth sessions.
- Authenticated API requests using short-lived Better Auth JWTs.
- Admin, buyer, and seller dashboards with seller approval gates.
- Public listing search, category, condition, location, price, and sort controls with server pagination.
- Listing detail page with category, seller rating, similar listings, wishlist toggles, and Stripe-backed Buy Now checkout.
- Seller listing creation, editing, inventory, profile, sales, and purchase pages.
- Admin management for users, sellers, applications, listings, categories, orders, payments, transactions, and reviews.
- Validated profile and listing image upload routes, plus the Bechedaw Assistant chat UI.

The Client uses the Express REST API at `http://localhost:5000` by default. Set `NEXT_PUBLIC_SERVER_API_URL` to use another API origin.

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

Copy `.env.example` to `.env.local` and set the required values. Keep real credentials out of Git. Google Login is optional and intentionally postponed.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Project structure

- `app/` — routes, layouts, and upload/auth API handlers.
- `components/` — shared marketplace, authentication, and dashboard UI.
- `hooks/` — session-related React hooks.
- `lib/` — Better Auth configuration, API client, and validation helpers.

The Express backend is maintained separately in `D:\project\full-project\Bechedaw.com-Server`. See that repository's README for Server setup.
