# CHANNA PELLET — Full-Stack Aquatic E-Commerce Platform

A production-ready e-commerce web application for **CHANNA PELLET** — a 250g resealable pouch of 2mm slow-sinking fish food formulated for snakehead (*Channa*) species — with Cash on Delivery and online payments via **Razorpay**.

## Live Demo

- **Storefront:** https://replace-degrees-assumes-book.trycloudflare.com
- **Admin panel:** https://replace-degrees-assumes-book.trycloudflare.com/admin

> The live demo is self-hosted on a Windows machine (local MongoDB + Cloudflare quick tunnel) — see [Self-hosting on Windows](#self-hosting-on-windows-local-mongodb--cloudflare-quick-tunnel). A quick-tunnel URL changes whenever `cloudflared` restarts, so update this link if the tunnel is restarted. The storefront accepts Cash on Delivery orders by default; online payments (Razorpay) and email (Resend) are enabled once their environment keys are configured.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Next.js Route Handlers (Node.js runtime), server-side pricing/stock validation, Zod request validation
- **Database:** MongoDB & Mongoose (`Users`, `Products`, `Orders`, `Notifications`, `Reviews`, `Newsletters`). In production a missing/unreachable database returns `503`; a temporary in-memory store is used only for local development when `MONGODB_URI` is not set.
- **Auth & Security:** `bcryptjs` password hashing, `jsonwebtoken` HTTP-only cookie session (`auth_token`), JWT carries identity only (role/account is re-read from the database on every request), role-based guards on all admin/order endpoints, rate limiting, security headers.
- **Payments:** Razorpay Orders API + Checkout.js with HMAC-SHA256 signature verification, server-side payment cross-check, idempotent webhook handling (`payment.captured`, `order.paid`, `payment.failed`), one-time checkout tokens, and automatic refund attempts + stock release when a paid order is cancelled.
- **Notifications:** Admin dashboard notification bell (polling + optional sound) and Resend email integration for customer/admin order emails and the contact form.

---

## Quick Start

Requirements: Node.js 20+ and npm. Optionally a MongoDB instance (local or Atlas).

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev
```

Open **http://localhost:3000**.

Without `MONGODB_URI`, local development uses an in-memory store that resets when the server restarts. The initial admin account is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

---

## Environment Variables (`.env.local` / hosting provider)

Copy `.env.example` to `.env.local` for local development and configure the same keys in your hosting provider (e.g. Vercel → Project Settings → Environment Variables).

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes (production) | MongoDB Atlas or local connection string. If omitted in dev, the in-memory store is used. |
| `JWT_SECRET` | Yes | Session signing secret. Use at least 32 random bytes in production (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Yes | Initial admin account seeded on first run. Change the password after first login in production. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL, e.g. `https://your-domain.com`. Used in metadata, emails and webhook docs. |
| `NEXT_PUBLIC_STORE_CURRENCY` | No | Display currency symbol. Default `₹`. |
| `NEXT_PUBLIC_DEFAULT_PRODUCT_PRICE` | No | Seed price for the product. Default `299`. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | For online payments | Razorpay API keys (`rzp_test_...` for testing, `rzp_live_...` in production). Without these, online payment is shown as "Not Configured"; COD keeps working. |
| `RAZORPAY_WEBHOOK_SECRET` | For online payments | Secret configured for the Razorpay webhook. Webhooks are rejected with `503` when unset. |
| `RAZORPAY_API_BASE_URL` | No (tests only) | Overrides the Razorpay REST base URL for local integration tests. Leave unset in production. |
| `RESEND_API_KEY` | No | Resend API key. Without it, order emails are recorded as `skipped_unconfigured` and the contact form returns `503`. |
| `EMAIL_FROM` | No | Verified sender in Resend. Default `CHANNA PELLET <onboarding@resend.dev>`. |
| `ADMIN_NOTIFICATION_EMAIL` | No | Admin email for new order alerts. Default `admin@channapellet.com`. |

### Razorpay Setup

1. Create an account at [razorpay.com](https://razorpay.com) and generate API keys (Dashboard → Account & Settings → API Keys). Put them in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Add a webhook in Dashboard → Account & Settings → Webhooks:
   - **URL:** `${NEXT_PUBLIC_SITE_URL}/api/payments/razorpay/webhook`
   - **Events:** `payment.captured`, `order.paid`, `payment.failed`
   - **Secret:** same value as `RAZORPAY_WEBHOOK_SECRET`
3. Test with a Razorpay test key first, then switch to live keys.

Order/payment lifecycle:
- Online orders are created as `Pending` with `paymentStatus: pending`; stock is reserved when the order is created.
- Payment is confirmed only after the checkout signature is verified **and** the payment is cross-checked with Razorpay (amount, order id, status). Webhooks use the same idempotent confirmation.
- If the customer closes the Razorpay modal, the checkout calls the cancel endpoint which cancels the pending order and releases stock (guarded by a one-time checkout token).
- If a paid online order is cancelled by an admin, the app attempts a Razorpay refund automatically. If the gateway rejects/fails the refund, the order is marked `refundStatus: pending` so it can be processed from the Razorpay dashboard and then marked completed in the admin order panel.
- COD orders are marked paid (`paymentStatus: completed`) when an admin marks them `Delivered`.

---

## Pricing & Shipping Rules

Single source of truth: `lib/pricing.ts`.

- Prices are calculated on the server from live product data; client-supplied prices are ignored. Money is computed in integer paise to avoid floating-point errors.
- Shipping: **₹60** flat; **free** for orders of **₹500** or more.
- Maximum 50 units per product and 20 distinct products per order.
- Stock is validated and decremented atomically in MongoDB; failed multi-item reservations are rolled back.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server (in-memory store if `MONGODB_URI` is unset). |
| `npm run build` | Production build. |
| `npm run start` | Start the production server (requires `npm run build`). |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm test` | Run the Vitest unit/integration test suite. |
| `npm run smoke` | Run the end-to-end HTTP smoke test against a running app (see below). |
| `node scripts/mock-razorpay-server.mjs` | Start a local mock Razorpay REST API on port 4010 for testing online payments end-to-end without real keys. |
| `powershell -ExecutionPolicy Bypass -File scripts/start-production.ps1` | Windows self-host helper: starts the local MongoDB service, the Next.js production server and a Cloudflare quick tunnel for a public HTTPS URL. |

### Local online-payment smoke test (no real Razorpay account)

```bash
node scripts/mock-razorpay-server.mjs
# In another terminal:
RAZORPAY_KEY_ID=rzp_test_local RAZORPAY_KEY_SECRET=test_secret_local \
RAZORPAY_WEBHOOK_SECRET=whsec_local RAZORPAY_API_BASE_URL=http://127.0.0.1:4010/v1 \
npm run dev
```

The mock server only implements the endpoints needed for orders, payment lookup and refunds and is intended strictly for local testing. Never point production at it.

With the mock server and the app (configured with the env vars above) both running, execute the end-to-end smoke test in a third terminal:

```bash
npm run smoke
```

It verifies catalog/404 behaviour, auth and admin authorization, COD order placement + status transitions + stock, review moderation and verified-purchase badges, newsletter/contact, admin product CRUD, notifications/stats, and the complete online payment lifecycle (order creation, signature verification, customer cancel, webhook confirmation/failure, automatic refund and refund fallback). It mutates the in-memory dev store, so restart the dev server before re-running.

---

## Database Models

- **Users (`models/User.ts`):** `name`, `email`, `password` (bcrypt hashed, `select: false`), `role` (`user` | `admin`), `phone`, `createdAt`
- **Products (`models/Product.ts`):** `name`, `slug`, `tagline`, `description`, `price`, `originalPrice`, `weight` (default `250g`), `category`, `targetFish`, `stock`, `image`, `additionalImages`, `specifications`, `feedingInstructions`, `benefits`, `ingredients`, `isActive`, `isFeatured`
- **Orders (`models/Order.ts`):** `orderNumber`, `user`, `customer` (name, email, phone, address, city, state, pincode, notes), `products[]`, `quantities`, `subtotal`, `shipping`, `total`, `paymentMethod` (`cod` | `online`), `paymentStatus` (`pending` | `completed` | `failed`), `orderStatus` (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered`, or `Cancelled`), `razorpayOrderId`, `razorpayPaymentId`, `paymentError`, `paidAt`, `trackingNumber`, `refundStatus`/`refundId`/`refundedAt`, `checkoutTokenHash` (`select: false`)
- **Reviews (`models/Review.ts`):** `product` (slug), `user`, `userName`, `userEmail`, `rating` (1–5), `comment`, `verifiedPurchase`, `isApproved` (moderated: new reviews start unapproved)
- **Notifications (`models/Notification.ts`):** `type`, `orderId`, `orderNumber`, `title`, `message`, `customerName`, `amount`, `isRead`, `emailStatus` (`pending` | `sent` | `failed` | `skipped_unconfigured`), `emailError`
- **Newsletters (`models/Newsletter.ts`):** `email` (unique)

Product ratings and review counts are computed from approved reviews only — there are no hard-coded ratings or seeded fake reviews.

---

## API Endpoints

### Public / Storefront
- `GET /api/health` — Database + payment/email configuration status
- `GET /api/products` — Active products with live rating summary (`?all=1` returns all products for admins)
- `GET /api/products/[id]` — Single product by id or slug (admin session required to view hidden products)
- `GET /api/reviews?product=slug` — Approved reviews for a product
- `POST /api/reviews` — Submit a review (signed-in users; stored unapproved until moderated; one per user per product)
- `GET /api/payments/config` — Public Razorpay key id + enabled flag
- `POST /api/newsletter` — Subscribe an email
- `POST /api/contact` — Send a contact message (requires email provider)

### Auth
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`

### Orders & Payments
- `POST /api/orders` — Create a COD order (server-priced, stock reserved)
- `GET /api/orders` — Own orders, or all orders for admins
- `GET /api/orders/[id]` — Order details (owner or admin)
- `PUT /api/orders/[id]` — Admin update: status transitions, tracking number, mark paid, cancel (stock restore + refund attempt), mark refund completed
- `POST /api/payments/razorpay/order` — Create a pending online order + Razorpay order
- `POST /api/payments/razorpay/verify` — Verify Razorpay checkout signature + payment and confirm order
- `POST /api/payments/razorpay/cancel` — Cancel a pending online order and release stock (requires checkout token)
- `POST /api/payments/razorpay/webhook` — Razorpay webhook (HMAC verified over raw body)

### Admin
- `GET /api/admin/stats` — Revenue, order counts, low-stock count, unread notifications
- `GET /api/admin/reviews` — All reviews (`?status=pending|approved|all`)
- `PATCH / DELETE /api/reviews/[id]` — Approve/unpublish or delete a review
- `POST /api/products`, `PUT / DELETE /api/products/[id]` — Product management
- `GET / PATCH /api/notifications` — List admin notifications / mark all read
- `PATCH /api/notifications/[id]` — Mark one notification read
- `POST /api/notifications/[id]/retry` — Retry sending the order email
- `GET /api/admin/users` — Registered users list

---

## Project Structure

```
app/                 Pages (App Router) and API route handlers
  admin/             Admin dashboard: overview, orders, products, reviews, users
  api/               REST API routes
  checkout/          Checkout + success pages
components/          Navbar, cart drawer, product cards, admin bell/sidebar, footer
lib/                 Business logic: store, pricing, validation, auth/session, Razorpay, email, rate limiting
models/              Mongoose schemas
scripts/             Local development helpers (mock Razorpay server)
tests/               Vitest test suite (pricing, validation, Razorpay, store/order lifecycle)
```

---

## Deployment Notes

1. Set all required environment variables (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, and Razorpay/Resend keys as needed) in your hosting provider.
2. Use a MongoDB Atlas cluster with a database user restricted to the app database.
3. Run `npm run build` locally before deploying; `npm run lint`, `npm run typecheck` and `npm test` should all pass.
4. Configure the Razorpay webhook URL with your production domain.
5. Never commit `.env.local` or real secrets.

### Self-hosting on Windows (local MongoDB + Cloudflare quick tunnel)

If you do not have a cloud host yet, the same production build can run on a Windows machine:

1. Extract the MongoDB Windows zip to `C:\ProgramData\ChannaServer\mongodb` and put `cloudflared.exe` in `C:\ProgramData\ChannaServer\tools`.
2. Copy the production values into `.env.production.local` (gitignored) and run `npm run build`.
3. Run `scripts/start-production.ps1`. It registers/starts the `ChannaMongoDB` Windows service (auto-start), launches `npm run start` on port 3000 and opens a public `https://*.trycloudflare.com` tunnel, saving the current URL to `C:\ProgramData\ChannaServer\logs\current-url.txt`.

Quick-tunnel URLs are temporary and change whenever `cloudflared` restarts; use a named Cloudflare tunnel or a cloud host for a permanent domain.
