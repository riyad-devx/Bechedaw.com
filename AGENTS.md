# Bechedaw.com — Master Project Instructions for AI Coding Agents

You are working on **Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods**, an Assignment-10_CAT_004 project.

These instructions apply to OpenCode, Codex, and any other AI coding agent working on this project.

Your responsibility is to follow the official assignment, existing project documentation, approved architecture, and the user's explicit instructions.

---

# 1. Project Identity and Objective

**Project Name:** Bechedaw.com

**Project Type:** Full-Stack Community Buy & Sell Marketplace.

**Main Objective:**

Build a professional, secure, role-based marketplace where users can buy and sell pre-owned products.

The platform should provide:
- Verified sellers.
- Admin-moderated product listings.
- Advanced product search and filtering.
- Secure online payments.
- Buyer reviews and seller ratings.
- Role-specific dashboards.
- AI-powered shopping assistance.
- Admin analytics and platform management.

This is a serious portfolio and assignment project. Code quality, functionality, security, design consistency, and deployment reliability are important.

# 2. Most Important Rules — Must Always Follow

These rules have the highest priority during development.

1. Follow the official Assignment-10_CAT_004 requirements.
2. Never invent additional requirements or features.
3. Never assume something that the user or assignment has not approved.
4. Work only inside the specific project directory authorized by the user.
5. Client and Server are separate projects.
6. Never modify Client while working on Server, or Server while working on Client.
7. Never modify unrelated files or project directories.
8. Never delete, rename, or restructure existing files without authorization.
9. Never install additional npm packages without the user's permission.
10. Never deploy, push code, create Git commits, or force-push without explicit permission.
11. Do not overwrite existing documentation without inspecting it first.
12. Never silently change an approved architecture or technology.
13. Do not use fake data in place of required real backend functionality.
14. Do not claim that something works without testing or verifying it.
15. If requirements are ambiguous or contradictory, stop and ask the user before making a decision.

**Important:** Doing more work does not automatically mean doing better work. Only complete the requested task.

# 3. Official Technology Stack

Follow this stack unless the user explicitly approves a change.

## Frontend — Client
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Better Auth integration
- MongoDB-backed API integration
- Motion / Framer Motion when required by the assignment

## Backend — Server
- Node.js
- Express.js
- TypeScript
- MongoDB Native Driver
- Modular Architecture
- Better Auth-compatible JWT verification

## Other Integrations
- Authentication: Better Auth
- Database: MongoDB
- Payment: Stripe or SSLCommerz
- AI: Google Gemini API (or another provider only if approved)
- API communication: REST API

Do not introduce Prisma, Mongoose, Firebase, NextAuth, or other alternative technologies unless the user explicitly approves them.

# 4. Project Separation Rules

The Client and Server are maintained independently.

## Client
The current Next.js repository root is the frontend project if no `client/` directory exists.

Expected frontend organization:

- `app/` — Next.js routes and layouts.
- `components/` — Reusable UI components.
- `lib/` — Frontend utilities and integrations.
- `hooks/` — Reusable React hooks.
- `types/` — TypeScript types.
- `public/` — Static assets.

Adapt to the actual existing project structure. Do not create unnecessary directories just to match this example.

## Server
The Backend is maintained in its own separate project/directory.

Expected backend organization:

- `src/config/` — Configuration and database connection.
- `src/middleware/` — Authentication, authorization, and shared middleware.
- `src/module/` — Feature-based modules.
- `src/types/` — Shared backend types.
- `src/utils/` — Utility functions.
- `src/app.ts` — Express application configuration.
- `src/server.ts` — Server startup.

Each feature module should follow the project's approved modular pattern, such as:

- Model — database operations.
- Controller — request handling and response generation.
- Route — API endpoint definitions.

Follow the existing architecture rather than restructuring unnecessarily.

**Never assume that the Client and Server share the same root directory.**

# 5. Documentation-First Development

Before implementing any task:

1. Inspect the existing project structure.
2. Read the relevant `AGENTS.md` instructions.
3. Read the official assignment requirements available to you.
4. Inspect existing documentation.
5. Review relevant source files.
6. Understand existing architecture and dependencies.
7. Identify the exact files that need modification.
8. Explain your implementation plan.
9. Wait for approval if the task requires decisions beyond the user's explicit request.

Documentation must describe the actual approved project, not an imaginary architecture.

Do not create unnecessary documentation files or duplicate existing documents.

For major development stages, maintain appropriate documentation covering:

- Project requirements.
- Architecture.
- Folder structure.
- Database design.
- API contracts.
- Authentication and authorization.
- Business logic.
- Integration details.
- Testing.
- Deployment.

Update documentation when an approved implementation changes the documented behavior.

# 6. Assignment Requirements — Source of Truth

Implement the following major modules.

## User Roles

There are exactly three primary roles:

1. Admin
2. User / Buyer
3. Seller

A seller must receive Admin approval before accessing seller-only functionality.

## Main Business Modules

- Users
- Categories
- Listings
- Orders
- Payments
- Reviews
- Seller Applications

Do not introduce additional business modules without approval.

## Seller Approval Workflow

1. Visitor registers and selects Sell.
2. Account is created with role `seller`.
3. Seller status becomes `pending`.
4. Admin reviews the seller application.
5. Admin approves or rejects the application.
6. Approved sellers can create listings.
7. Pending sellers cannot access seller-only functionality.

Existing users can also apply to become sellers.

## Listing Approval Workflow

1. Approved seller creates a listing.
2. Listing is initially pending.
3. Admin reviews the listing.
4. Admin approves or rejects it.
5. Approved listings become publicly available.
6. Sold listings must no longer be available for purchase.

Do not silently resolve ambiguity between `approved` and `active` listing statuses. Follow an explicitly approved design decision.

# 7. Database Requirements

Use MongoDB Native Driver.

The assignment lists these collections:

1. `users`
2. `categories`
3. `listings`
4. `orders`
5. `payments`
6. `reviews`
7. `sellerApplications`

**Important assignment ambiguity:** The assignment says eight collections but explicitly defines only seven.

Do not invent an eighth collection. Document the discrepancy and ask the user if a decision is needed.

Follow the assignment's logical fields and relationships.

Important relationships:

- Users own listings.
- Listings belong to categories.
- Orders reference buyers, sellers, and listings.
- Payments reference orders.
- Reviews reference completed orders.
- Seller applications reference users.

Use appropriate MongoDB indexes, unique constraints, validation, and aggregation pipelines where required.

Do not change the database design without approval.

# 8. Authentication and Authorization

Use Better Auth with the MongoDB adapter.

Requirements:

- Registration with name, email, password, profile image, and role selection.
- Unique email addresses.
- Password minimum six characters.
- At least one uppercase and one lowercase letter.
- Buyer registration creates an active user account.
- Seller registration creates a pending seller account.
- Login with email and password.
- Maintain authenticated sessions after page reload.
- Secure logout.
- Google login is optional.

## Security

Implement:

- JWT verification on the Express backend.
- Authentication middleware.
- Role-based authorization middleware.
- Seller approval checks.
- Resource ownership checks.
- Admin-only route protection.

Never trust frontend-supplied roles, prices, ownership IDs, or payment status.

Never allow users to access another user's private resources by changing a URL or request payload.

Pending sellers must not access seller-only APIs.

# 9. Required Frontend Pages

Implement the pages required by the assignment:

- Home Page
- Browse Listings
- Listing Details
- Category
- About Us
- Contact
- Login
- Register
- Become a Seller
- User Dashboard
- Seller Dashboard
- Admin Dashboard
- Not Found (404)
- Unauthorized Access

Implement the Navbar and Footer according to the assignment.

## Navbar

- Bechedaw.com logo and name.
- Home, Browse Listings, Categories, About Us, Contact.
- Product search.
- Login and Register for unauthenticated users.
- Profile image and dropdown for authenticated users.
- Role-specific Dashboard link.
- My Listings for sellers only.
- My Orders.
- Profile Settings.
- Logout.
- Responsive mobile hamburger menu.

## Footer

- Logo and description.
- Quick navigation.
- About Us, Contact, Terms.
- Contact information.
- Social links with the new X logo.
- Copyright.
- Newsletter UI.

# 10. Home Page Requirements

The Home Page must include:

## A. Hero Section

- Attractive marketplace banner.
- Meaningful heading and description.
- Primary CTA: Start Selling.
- Secondary CTA: Explore Listings.
- High-quality relevant imagery.
- Professional visual composition.
- Responsive layout.

## B. Featured Listings

Fetch actual approved and featured listings from the backend.

Each card should include:

- Product image.
- Title.
- Short description.
- Price.
- Category.
- Condition.
- Seller location.
- View Details button.

Include loading skeletons and empty states.

## C. How It Works

Explain the four steps:

1. Create an account.
2. List a product or browse listings.
3. Complete a secure transaction.
4. Receive the product and leave a review.

## D. Popular Categories

Include:

- Electronics
- Furniture
- Vehicles
- Books
- Fashion
- Home Appliances

Load actual category data where required.

## E. Why Choose Bechedaw.com?

Highlight:

- Verified Sellers
- Moderated Listings
- Secure Payments
- Community Reviews
- AI Shopping Assistant

## F. Other Required Sections

- Dynamic testimonials when available.
- CTA encouraging users to start selling.
- Appropriate animations.
- Smooth scrolling.
- Consistent responsive design.

Do not use fake testimonials or fake listings.

# 11. Dashboard Requirements

## User Dashboard

Route: `/dashboard/user`

Include:

- Total Orders.
- Total Amount Spent.
- Wishlist Count.
- Recent Orders.
- Recent Reviews.
- My Orders.
- Order Details.
- My Reviews.
- Become a Seller.
- Profile Management.

Users can review only delivered orders, and only once per order.

## Seller Dashboard

Route: `/dashboard/seller`

Only approved sellers can access it.

Include:

- Total Listings.
- Active Listings.
- Pending Listings.
- Sold Listings.
- Total Orders Received.
- Total Sales Revenue.
- Pending Shipments.
- Recent Orders.
- My Listings.
- Create Listing.
- Edit Listing.
- My Sales.
- My Purchases.
- Profile Management.

## Admin Dashboard

Route: `/dashboard/admin`

Include:

- Total Users.
- Total Sellers.
- Total Listings.
- Total Orders.
- Total Revenue.
- Monthly Listing Trends.
- Monthly Order Trends.
- Manage Users.
- Manage Sellers.
- Manage Listings.
- Manage Categories.
- Manage Orders.
- Manage Transactions.
- Manage Reviews.

Use backend MongoDB aggregation pipelines for statistics.

# 12. Payment Integration

Use Stripe or SSLCommerz as approved by the user.

Required workflow:

1. Buyer selects a listing.
2. Buyer confirms shipping details.
3. Payment session is created.
4. Buyer completes payment through the gateway.
5. Backend verifies the payment.
6. Payment record is stored.
7. Order payment status becomes paid.
8. Seller receives the order.
9. Seller ships the item.
10. Buyer marks the item delivered.
11. Buyer can submit a review.

Security rules:

- Never trust the frontend for payment amounts.
- Retrieve the actual price from the database.
- Generate unique transaction IDs.
- Prevent duplicate successful payments.
- Verify payment server-side.
- Do not mark an order paid before verification.
- Do not allow payment for cancelled or invalid orders.

# 13. AI Shopping Assistant

Implement the mandatory **Bechedaw Assistant**.

Use Google Gemini API by default.

Required functionality:

- Conversational chat interface.
- Understand natural-language product searches.
- Recommend relevant actual listings.
- Suggest product categories.
- Explain product conditions and prices.
- Answer platform-related questions.
- Explain buying, selling, payments, and reviews.
- Display loading indicators.
- Handle errors gracefully.

Security:

- Gemini API key must remain on the backend.
- All AI requests must go through backend APIs.
- Only safe, relevant platform data can be exposed to the assistant.
- Never invent listings, prices, or availability.
- Recommendations must be grounded in actual database records.

# 14. Advanced Search and Filtering

Implement search and filtering through backend MongoDB queries.

Required capabilities:

- Search title.
- Search description.
- Category filter.
- Minimum price.
- Maximum price.
- Condition filter.
- Location filter.
- Price low to high.
- Price high to low.
- Newest first.
- Popularity by views.
- Pagination with at least two pages when sufficient results exist.

Do not load all listings and filter them only on the frontend.

# 15. Analytics

Implement backend aggregation pipelines for:

- Total listings per seller.
- Total orders per seller.
- Revenue per seller.
- Monthly revenue trends.
- Listing status distribution.
- Popular categories.
- Monthly order trends.
- Platform-wide Admin statistics.
- Pending seller applications.
- Seller approval trends.

Use relevant MongoDB aggregation operators, including:

`$match`, `$group`, `$project`, `$lookup`, `$sort`.

Do not calculate authoritative dashboard statistics from frontend arrays.

# 16. UI/UX and Design Rules

The website must look professional and unique.

Follow these design principles:

- Consistent color palette.
- Professional typography.
- Proper contrast.
- Balanced spacing.
- Consistent button styles.
- Consistent border radius.
- Appropriate shadows.
- High-quality product imagery.
- Equal card dimensions.
- Responsive grids.
- Polished loading and empty states.
- Useful hover interactions.
- Accessible form controls.
- Mobile-friendly navigation.

Avoid:

- Generic template designs.
- Excessive gradients.
- Unnecessary animations.
- Cluttered layouts.
- Inconsistent spacing.
- Random color combinations.
- Fake content presented as real data.

Use existing shadcn/ui components and project conventions where appropriate.

Do not install new UI libraries without permission.

# 17. Validation, Error Handling and Notifications

## Validation

Validate forms on both frontend and backend.

Important validation includes:

- Registration.
- Login.
- Listing creation.
- Listing updates.
- Category selection.
- Product price.
- Product images.
- Seller applications.
- Payment requests.
- Review submissions.

## Error Handling

Provide:

- Loading states.
- User-friendly API errors.
- 404 page.
- Unauthorized page.
- Error boundaries where appropriate.
- Safe backend error responses.

## Notifications

Implement assignment-required notifications for:

- Listing approval/rejection.
- Seller application approval/rejection.
- New orders.
- Successful payments.
- Order status updates.

Do not claim that email or real-time notifications exist unless implemented and tested.

# 18. Code Quality and Architecture

Write code that is:

- Simple.
- Readable.
- Maintainable.
- Type-safe.
- Modular.
- Reusable where appropriate.
- Consistent with the existing project.

Avoid:

- Unnecessary abstraction.
- Overengineering.
- Huge components.
- Duplicate logic.
- Excessive dependencies.
- Unnecessary file creation.
- Unrelated refactoring.

Keep business logic separate from presentation and request handling.

For the backend, follow the approved Model–Controller–Route modular pattern.

Use meaningful names and clear types.

# 19. Environment Variables and Secrets

Never hardcode:

- MongoDB credentials.
- JWT secrets.
- Better Auth secrets.
- Stripe secret keys.
- SSLCommerz credentials.
- Gemini API keys.
- Private API credentials.

Use environment variables.

Maintain appropriate `.env.example` files with placeholder values only.

Never expose backend secrets through `NEXT_PUBLIC_` variables.

Never print secret values in reports, documentation, or terminal output.

Do not overwrite an existing `.env` file.

# 20. Git and Commit Requirements

The assignment requires:

- Minimum 20 meaningful Client commits.
- Minimum 12 meaningful Server commits.

Use descriptive commit messages.

Examples:

- `feat(client): implement responsive navbar`
- `feat(client): add homepage hero section`
- `feat(server): add database connection`
- `feat(server): implement listing module`

Important:

- Do not create commits automatically.
- Do not make empty or meaningless commits.
- Do not manipulate commit history to satisfy the requirement.
- Ask permission before committing or pushing.
- Track meaningful completed work so the required commit count can be achieved naturally.

# 21. Testing Requirements

Test each implemented feature according to its purpose.

Frontend testing should cover:

- Responsive layouts.
- Navigation.
- Form validation.
- Loading states.
- Error states.
- Authenticated and unauthenticated UI.
- API integration.

Backend testing should cover:

- API success responses.
- API error responses.
- Validation.
- Authentication.
- Role authorization.
- Ownership protection.
- Seller approval restrictions.
- Payment verification.
- Duplicate prevention.
- Database operations.

Never claim a test passed unless it was actually executed successfully.

Report tests that could not be performed.

# 22. Deployment Requirements

The final application must work in production.

Verify:

- Client deployment.
- Server deployment.
- Environment variables.
- CORS configuration.
- API URLs.
- Database connection.
- Authentication.
- Session persistence after refresh.
- Private route access.
- Role authorization.
- Payment gateway integration.
- Refreshing nested routes.
- Error handling.

Do not deploy until the user approves deployment.

Never claim production readiness based only on local development.

# 23. Mandatory Development Workflow

Follow this workflow for every task.

## Step 1 — Understand

Read the relevant instructions, documentation, and source files.

## Step 2 — Inspect

Identify the current implementation and exact files involved.

## Step 3 — Plan

Explain:

- What needs to be done.
- Which files will be created.
- Which files will be modified.
- How the implementation will work.
- Any dependency or configuration requirements.

## Step 4 — Approval

If the task contains unresolved decisions, ask the user before proceeding.

Do not ask unnecessary questions when the requirements are already clear.

## Step 5 — Implement

Complete only the approved task.

Keep the changes minimal and focused.

## Step 6 — Verify

Run appropriate checks and tests if authorized and possible.

Do not install packages without permission.

## Step 7 — Report

Provide a concise report containing:

- Completed work.
- Created files.
- Modified files.
- Important implementation details.
- Tests performed.
- Test results.
- Remaining issues.
- Any decisions requiring approval.

## Step 8 — Stop

Stop after completing the requested task.

Do not automatically start the next task.

Wait for the user's review and approval.

# 24. Handling Ambiguous Requirements

If assignment requirements conflict, document the conflict.

Examples:

**Database collections:** The assignment says eight collections but defines seven. Do not invent another collection.

**Listing statuses:** The assignment uses pending, approved, rejected, sold, and active. Do not silently decide how approved and active relate.

**Seller registration:** Follow the stated pending approval workflow.

**Optional features:** Do not implement optional distinction features unless the user requests them.

Ask the user when a decision affects architecture, database design, API contracts, security, or business logic.

# 25. Communication Rules

The user prefers:

- Simple Bangla explanations alongside English technical terms.
- Beginner-friendly step-by-step guidance.
- Exact file paths.
- Clear folder structures.
- Explanation of each file's responsibility.
- Complete code when requested.
- Exact Windows PowerShell commands when needed.
- Simple explanations of errors.
- Short and direct implementation prompts.
- Review after each development stage.

When explaining technical work:

1. Explain what will happen.
2. Explain why it is necessary.
3. Mention the exact file paths.
4. Explain how to run or test it.
5. Explain expected results.

Do not overwhelm the user with unnecessary technical details.

# 26. Final Authority and Instruction Priority

Follow this priority order:

1. Explicit user instruction for the current task.
2. Official Assignment-10_CAT_004 requirements.
3. User-approved project decisions and documentation.
4. Existing project architecture and coding conventions.
5. These Master Project Instructions.
6. General development best practices.

If two instructions conflict, do not silently choose one. Explain the conflict and ask the user when necessary.

---

# FINAL RULE

**Your job is not to independently redesign or expand Bechedaw.com. Your job is to help the user build the exact approved project, one carefully reviewed step at a time.**

Before making any changes, confirm that you understand the authorized project directory and the exact requested task.

Never modify the separate Client or Server project without explicit authorization.

Always stop after the approved task is completed and wait for the user's next instruction.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
