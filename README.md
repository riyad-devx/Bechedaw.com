# 🛍️ Bechedaw.com — Community Buy & Sell Marketplace

<p align="center">
  <strong>A Modern Community Marketplace for Buying and Selling Products</strong>
</p>

<p align="center">
  A full-stack marketplace platform where users can explore products, sellers can manage listings, and administrators can manage the entire marketplace.
</p>

<<<<<<< HEAD
<p align="center">
  <img src="https://img.shields.io/badge/Next.js-Framework-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Language-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-Runtime-green?logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?logo=tailwindcss" alt="Tailwind CSS" />
</p>

---
=======
- Marketplace home page with responsive navigation and footer.
- Buyer and seller registration, email/password and Google login, and Better Auth sessions.
- Authenticated API requests using short-lived Better Auth JWTs.
- Admin, buyer, and seller dashboards with seller approval gates.
- Public listing search, category, condition, location, price, and sort controls with server pagination.
- Listing detail page with category, seller rating, similar listings, wishlist toggles, and Stripe-backed Buy Now checkout.
- Seller listing creation, editing, inventory, profile, sales, and purchase pages.
- Admin management for users, sellers, applications, listings, categories, orders, payments, transactions, and reviews.
- Validated profile and listing image upload routes, plus the Bechedaw Assistant chat UI.

The Client uses the Express REST API at `http://localhost:5000` by default. Set `NEXT_PUBLIC_SERVER_API_URL` to use another API origin. Express Server routes are mounted at the origin root (for example `/listing`, `/payment/checkout`, `/assistant`) without an `/api` prefix. Only the Next.js internal handlers `/api/auth/*` and `/api/upload/*` live under `/api` on the Client. The legacy `/api/checkout_sessions` endpoint is retired and returns `410 Gone`; marketplace checkout uses the authenticated Server `POST /payment/checkout` flow.
>>>>>>> e8a0f99 (Update frontend features and documentation)

## 🌐 Live Website

- **Live Client:** https://bechedaw-com-seven.vercel.app
- **Backend API:** https://bechedaw-com-server-chi.vercel.app
- **GitHub Client:** https://github.com/riyad-devx/Bechedaw.com
- **GitHub Server:** https://github.com/riyad-devx/Bechedaw.com-Server

---

## 📖 About The Project

Bechedaw.com is a full-stack community buy-and-sell marketplace designed to make online trading simple, secure, and convenient.

Users can browse products, search for items, view product details, place orders, and submit reviews.

Sellers can apply for seller accounts, manage their product listings, and track their orders.

Administrators can manage users, approve seller applications, moderate listings, manage categories, and monitor marketplace activities.

The platform also includes an AI-powered assistant to help users find products and understand how the marketplace works.

---

## ✨ Key Features

### 👤 User Features
- User registration and secure login.
- User profile management.
- Browse approved product listings.
- Search and filter products.
- Filter products by category, price, condition, and location.
- View detailed product information.
- Add products to orders.
- Secure checkout and online payment.
- View order history.
- Submit product reviews.
- Apply to become a seller.

### 🏪 Seller Features
- Seller application system.
- Admin approval required before becoming an active seller.
- Create new product listings.
- Update and manage existing listings.
- Delete product listings.
- View seller dashboard.
- Monitor listing and order information.
- Manage seller profile.

### 🛡️ Admin Features
- Admin dashboard with marketplace overview.
- Manage registered users.
- Approve or reject seller applications.
- Manage product listings.
- Approve and moderate listings.
- Manage product categories.
- Manage orders and payments.
- Monitor product reviews.
- View marketplace reports.
- Manage administrator profile.

### 🤖 Bechedaw AI Assistant
- AI-powered marketplace assistant.
- Helps users discover relevant products.
- Answers marketplace-related questions.
- Provides product search assistance.
- Uses Gemini AI with fallback handling.
- Uses marketplace database information to support relevant responses.

### 💳 Payment Features
- Stripe payment integration.
- Checkout process.
- Payment status management.
- Payment success and failure handling.
- Order and payment information management.

### 🔔 Notification System
- Success notifications.
- Error notifications.
- Login and registration feedback.
- Profile update feedback.
- User-friendly operation feedback.

---

## 🧰 Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Lucide React
- Better Auth

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth integration
- JWT Authentication
- Role-Based Access Control (RBAC)

### Additional Services
- Stripe — Payment Processing
- Google Gemini AI — AI Assistant
- ImgBB — Image Hosting
- Vercel — Deployment

---

## 🏗️ Project Architecture

The project is divided into two independent repositories.

```text
Bechedaw.com/
│
├── Client/
│   ├── app/
│   │   ├── (public)/
│   │   ├── dashboard/
│   │   ├── checkout/
│   │   └── ...
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── types/
│   ├── package.json
│   └── README.md
│
└── Server/
    ├── src/
    │   ├── modules/
    │   ├── routes/
    │   ├── middlewares/
    │   ├── config/
    │   ├── lib/
    │   └── ...
    ├── package.json
    └── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Client Repository

```bash
git clone https://github.com/riyad-devx/Bechedaw.com.git

cd Bechedaw.com
```

### 2. Install Client Dependencies

```bash
npm install
```

### 3. Configure Client Environment Variables

Create a `.env.local` file in the client root directory.

```env
NEXT_PUBLIC_SERVER_API_URL=http://localhost:5000
```

Add other authentication-related environment variables according to your existing Better Auth configuration.

### 4. Run the Client

```bash
npm run dev
```

<<<<<<< HEAD
Client runs at:
=======
Copy `.env.example` to `.env.local` and set the required values. Keep real credentials out of Git.

Required environment variables:

- `MONGODB_URI` — MongoDB connection string used by Better Auth.
- `BETTER_AUTH_URL` — Client origin (`http://localhost:3000` locally).
- `BETTER_AUTH_SECRET` — long random Better Auth signing secret.
- `NEXT_PUBLIC_SERVER_API_URL` — Express Server origin (no trailing `/api`).
- `IMGBB_API_KEY` — server-side ImgBB key for validated profile/listing image uploads.

Optional environment variables:

- `NEXT_PUBLIC_CONTACT_EMAIL` — recipient address used by the Contact page's `mailto:` handoff.
- `ADMIN_EMAILS` — comma-separated allowlist that promotes matching accounts to Admin.
- `BETTER_AUTH_TRUSTED_ORIGINS` (or legacy `TRUSTED_ORIGINS`) — comma-separated extra origins accepted by Better Auth, in addition to `BETTER_AUTH_URL` and the built-in production/local origins.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — enable Google login when both are set.

To enable Google login, add `http://localhost:3000/api/auth/callback/google` (or `${BETTER_AUTH_URL}/api/auth/callback/google` in production) as an authorized redirect URI in Google Cloud Console.
>>>>>>> e8a0f99 (Update frontend features and documentation)

```text
http://localhost:3000
```

### 5. Clone the Server Repository

Open another terminal:

```bash
git clone https://github.com/riyad-devx/Bechedaw.com-Server.git

cd Bechedaw.com-Server
```

### 6. Install Server Dependencies

```bash
npm install
```

### 7. Configure Server Environment Variables

Create a `.env` file in the server root directory.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string
DB_NAME=your_database_name

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

CLIENT_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key

IMGBB_API_KEY=your_imgbb_api_key
```

**Note:** Environment variable names must match the actual application configuration. Never commit secret keys or `.env` files to GitHub.

### 8. Run the Server

```bash
npm run dev
```

Server runs at:

```text
http://localhost:5000
```

---

## 🔐 Authentication & Authorization

The platform uses Better Auth for authentication and JWT-based authorization.

Role-based access control includes:

| Role | Access |
|---|---|
| User | Browse products, order and review |
| Seller | Manage seller listings and orders |
| Admin | Manage the entire marketplace |

Protected backend routes verify authentication and user permissions before allowing restricted operations.

Seller approval is required before a user can access seller listing-management functionality.

---

## 📂 Main Application Modules

| Module | Description |
|---|---|
| Authentication | Login and registration |
| Listings | Product creation and management |
| Categories | Product category management |
| Users | User profile and account management |
| Orders | Order placement and tracking |
| Payments | Payment processing |
| Reviews | Product review management |
| Seller Applications | Seller approval workflow |
| Admin Dashboard | Marketplace administration |
| AI Assistant | AI-powered marketplace support |

---

## 🚀 Deployment

The application is deployed using Vercel.

**Client Production URL:**

https://bechedaw-com-seven.vercel.app

**Server Production URL:**

https://bechedaw-com-server-chi.vercel.app

For production deployment, configure the required environment variables in the respective Vercel projects.

---

## 🧪 Testing

The project uses TypeScript checking, ESLint, and production build verification.

Client verification commands:

```bash
npm run typecheck
npm run lint
npm run build
```

Server verification commands:

```bash
npm run build
```

<<<<<<< HEAD
---

## 🔒 Security

- Secure authentication.
- JWT-based protected API routes.
- Role-based access control.
- Seller approval workflow.
- Environment-based secret management.
- Server-side payment processing.
- Restricted administrative operations.

---

## 🎯 Project Goals

- Build a modern community marketplace.
- Provide a user-friendly buying and selling experience.
- Implement secure authentication and authorization.
- Support seller and administrator workflows.
- Integrate online payment processing.
- Provide AI-powered marketplace assistance.
- Develop a scalable full-stack application.

---

## 👨‍💻 Developer

**Tamim Mia Riyad**

Full Stack Developer

- **GitHub:** https://github.com/riyad-devx
- **LinkedIn:** https://www.linkedin.com/in/md-riyad32/
- **Portfolio:** https://riyad-portfolio-ten.vercel.app

---

## 📜 License

This project was developed for educational purposes as part of the Programming Hero assignment.

---

<p align="center">
  <strong>Bechedaw.com — Buy Smart. Sell Easy. Connect Better.</strong>
</p>

<p align="center">
  Made with ❤️ by Tamim Mia Riyad
</p>
=======
The Express backend is maintained separately in `D:\project\full-project\Bechedaw.com-Server`. See that repository's README for Server setup.

## Deployment

The Client is deployed as a Next.js app with Vercel. Configure the environment variables from `.env.example` in the Vercel project:

- `BETTER_AUTH_URL` must be the public Client origin.
- `NEXT_PUBLIC_SERVER_API_URL` must be the public Express Server origin (no `/api` suffix).
- `MONGODB_URI`, `BETTER_AUTH_SECRET`, and `IMGBB_API_KEY` must be set as server-side secrets.
- The Server's `CORS_ORIGIN` must include the exact public Client origin(s) you use.

Client and Server changes that depend on each other should be deployed together only after explicit approval, using `vercel --prod` in each project.

## Known integration limits

- The Contact page validates fields client-side and opens a `mailto:` draft to `NEXT_PUBLIC_CONTACT_EMAIL`; there is no backend contact module.
- In-app/email notifications and the admin Stripe refund integration depend on Server APIs/modules that are not yet available. The Client does not render fake notification data.
>>>>>>> e8a0f99 (Update frontend features and documentation)
