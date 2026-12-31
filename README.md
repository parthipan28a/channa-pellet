# CHANNA PELLET — Full-Stack Aquatic E-Commerce Platform

A production-ready e-commerce web application for **CHANNA PELLET** — a 250g resealable pouch of 2mm slow-sinking fish food formulated for snakehead (*Channa*) species — with Cash on Delivery, online payments via **Razorpay**, and **WhatsApp Pay (UPI)** where customers pay via UPI (directly to your UPI ID or using the UPI details you share on WhatsApp) and send the payment screenshot on WhatsApp.

## Live Demo

- **Storefront:** https://consumer-andrea-auckland-clocks.trycloudflare.com
- **Admin panel:** https://consumer-andrea-auckland-clocks.trycloudflare.com/admin

> The live demo is self-hosted on a Windows machine (local MongoDB + Cloudflare quick tunnel) — see [Self-hosting on Windows](#self-hosting-on-windows-local-mongodb--cloudflare-quick-tunnel). A quick-tunnel URL changes whenever `cloudflared` restarts, so update this link if the tunnel is restarted. The storefront accepts Cash on Delivery orders by default; WhatsApp Pay (UPI) is enabled once `WHATSAPP_PAY_NUMBER` is configured, and online payments (Razorpay) / email (Resend) are enabled once their environment keys are configured.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Next.js Route Handlers (Node.js runtime), server-side pricing/stock validation, Zod request validation
- **Database:** MongoDB & Mongoose (`Users`, `Products`, `Orders`, `Notifications`, `Reviews`, `Newsletters`). In production a missing/unreachable database returns `503`; a temporary in-memory store is used only for local development when `MONGODB_URI` is not set.
- **Auth & Security:** `bcryptjs` password hashing, `jsonwebtoken` HTTP-only cookie session (`auth_token`), JWT carries identity only (role/account is re-read from the database on every request), role-based guards on all admin/order endpoints, rate limiting, security headers.
- **Payments:** Razorpay Orders API + Checkout.js with HMAC-SHA256 signature verification, server-side payment cross-check, idempotent webhook handling (`payment.captured`, `order.paid`, `payment.failed`), one-time checkout tokens, and automatic refund attempts + stock release when a paid order is cancelled. **WhatsApp Pay (UPI):** optional UPI deep link + QR code (or WhatsApp chat mode when no UPI ID is configured), pre-filled WhatsApp order/screenshot buttons, manual payment confirmation (with optional UPI/UTR reference) by the store owner, and manual refund flagging on cancellation.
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

Without `MONGODB_URI`, local development uses an in-memory store that resets when the server restarts. The initial admin account is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. To change the admin email or password on an already-seeded database, update those two variables and run `node --env-file=.env.production.local scripts/set-admin.mjs` — it updates the existing admin account (or creates one if missing) using the bcrypt hash of `ADMIN_PASSWORD`.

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
| `WHATSAPP_PAY_NUMBER` | For WhatsApp Pay | Store WhatsApp number that receives orders and payment screenshots (country code, e.g. `919876543210` or `+91 98765 43210`). Enables WhatsApp Pay at checkout. |
| `WHATSAPP_PAY_UPI_ID` | No | UPI ID that receives customer payments directly (e.g. `yourname@ybl`, `9876543210@upi`). When set, the payment page shows the UPI ID, QR code and "Open UPI App" button. When empty, the customer sends the order on WhatsApp and you share your UPI ID / QR code in the chat. |
| `WHATSAPP_PAY_PAYEE_NAME` | No | Payee name shown in the customer's UPI app / order message. Default `CHANNA PELLET`. |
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

### WhatsApp Pay (UPI) Setup

This lets customers pay **you directly** (no payment gateway or KYC needed) while the order arrives on WhatsApp:

1. Set `WHATSAPP_PAY_NUMBER` to the WhatsApp number that should receive order messages / payment screenshots (e.g. `919003858379` or `+91 90038 58379`). This alone enables WhatsApp Pay.
2. Optionally set `WHATSAPP_PAY_UPI_ID` to the UPI ID where you want to receive money (GPay / PhonePe / Paytm / BHIM all support UPI IDs) and `WHATSAPP_PAY_PAYEE_NAME` to the name shown in the customer's UPI app. **Without a UPI ID, WhatsApp Pay runs in chat mode** — no UPI deep link or QR code is shown; the customer sends the order on WhatsApp and you reply with your UPI ID / QR code in the chat.
3. Restart the server (these are read at runtime, no rebuild needed). `GET /api/health` shows `whatsappPayConfigured: true` and the checkout page shows the **WhatsApp Pay — UPI** option. Without `WHATSAPP_PAY_NUMBER` the option stays hidden/disabled and COD keeps working.
4. Customer flow: checkout → order is reserved (`Pending`, stock decremented) → payment page shows the amount and **Send Order on WhatsApp** / **I've Paid — Send Screenshot** buttons. When a UPI ID is configured it also shows your UPI ID, a UPI deep link ("Open UPI App") and a QR code; in chat mode the customer gets your UPI details from you on WhatsApp. The customer pays and shares the payment screenshot from their own WhatsApp.
5. Owner flow: check your UPI app / bank statement for the credit (amount + order number note) → open **Admin → Orders** → find the order (`paymentStatus: pending`, method `WhatsApp UPI`) → optionally paste the UPI transaction ID / UTR → **Mark as Paid**. The payment is marked `completed` and the order moves to `Confirmed` automatically. The customer's order page refreshes automatically and shows "Payment Received".
6. If a customer does not pay, they can cancel the unpaid order from the payment page (releases reserved stock), or you can cancel it from the admin panel (payment marked `failed`, stock released). Cancelling a **paid** WhatsApp order flags `refundStatus: pending`; refund the amount back to the customer's UPI and click **Mark Refund Completed**.

> Note: real in-chat "WhatsApp Pay" (Meta/NPCI) requires a WhatsApp Business API account via a payment partner. This module implements the UPI + WhatsApp confirmation flow, which needs only your own WhatsApp number (and optionally a UPI ID) and sends the money straight to your UPI account.

Order/payment lifecycle:
- Online orders are created as `Pending` with `paymentStatus: pending`; stock is reserved when the order is created.
- WhatsApp Pay orders are created as `Pending` with `paymentStatus: pending` and the same stock reservation; they become `Confirmed`/`completed` only when the owner marks the UPI payment as received.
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
- **Orders (`models/Order.ts`):** `orderNumber`, `user`, `customer` (name, email, phone, address, city, state, pincode, notes), `products[]`, `quantities`, `subtotal`, `shipping`, `total`, `paymentMethod` (`cod` | `online` | `whatsapp`), `paymentStatus` (`pending` | `completed` | `failed`), `orderStatus` (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered`, or `Cancelled`), `razorpayOrderId`, `razorpayPaymentId`, `paymentReference` (UPI/UTR for WhatsApp Pay), `paymentError`, `paidAt`, `trackingNumber`, `refundStatus`/`refundId`/`refundedAt`, `checkoutTokenHash` (`select: false`)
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
- `GET /api/payments/config` — Public payment config: Razorpay enabled flag + key id, and WhatsApp Pay enabled flag + optional UPI ID (`null` in chat mode) / payee name
- `POST /api/newsletter` — Subscribe an email
- `POST /api/contact` — Send a contact message (requires email provider)

### Auth
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`

### Orders & Payments
- `POST /api/orders` — Create a COD order (server-priced, stock reserved)
- `GET /api/orders` — Own orders, or all orders for admins
- `GET /api/orders/[id]` — Order details (owner or admin)
- `PUT /api/orders/[id]` — Admin update: status transitions, tracking number, mark paid (with optional `paymentReference` UPI/UTR), cancel (stock restore + refund attempt / manual refund flag), mark refund completed
- `POST /api/payments/razorpay/order` — Create a pending online order + Razorpay order
- `POST /api/payments/razorpay/verify` — Verify Razorpay checkout signature + payment and confirm order
- `POST /api/payments/razorpay/cancel` — Cancel a pending online order and release stock (requires checkout token)
- `POST /api/payments/razorpay/webhook` — Razorpay webhook (HMAC verified over raw body)
- `POST /api/payments/whatsapp/order` — Create a pending WhatsApp Pay (UPI) order and reserve stock (returns the UPI ID, or `null` in chat mode)
- `POST /api/payments/whatsapp/cancel` — Cancel an unpaid WhatsApp Pay order and release stock (requires checkout token)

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
lib/                 Business logic: store, pricing, validation, auth/session, Razorpay, WhatsApp Pay (UPI), email, rate limiting
models/              Mongoose schemas
scripts/             Helpers (mock Razorpay server, Windows production start script, smoke test, admin credential updater)
tests/               Vitest test suite (pricing, validation, Razorpay, WhatsApp Pay, store/order lifecycle)
```

---

## Deployment Notes

1. Set all required environment variables (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, and WhatsApp Pay / Razorpay / Resend keys as needed) in your hosting provider.
2. Use a MongoDB Atlas cluster with a database user restricted to the app database.
3. Run `npm run build` locally before deploying; `npm run lint`, `npm run typecheck` and `npm test` should all pass.
4. Configure the Razorpay webhook URL with your production domain.
5. Never commit `.env.local` or real secrets.

### Self-hosting on Windows (local MongoDB + Cloudflare quick tunnel)

If you do not have a cloud host yet, the same production build can run on a Windows machine:

1. Extract the MongoDB Windows zip to `C:\ProgramData\ChannaServer\mongodb` and put `cloudflared.exe` in `C:\ProgramData\ChannaServer\tools`.
2. Copy the production values into `.env.production.local` (gitignored) and run `npm run build`.
3. Run `scripts/start-production.ps1`. It registers/starts the `ChannaMongoDB` Windows service (auto-start), launches `npm run start` on port 3000 and opens a public `https://*.trycloudflare.com` tunnel (HTTP/2 over TCP, which is much more stable than QUIC/UDP on home/ISP networks), saving the current URL to `C:\ProgramData\ChannaServer\logs\current-url.txt`.
4. Register the watchdog so the stack recovers automatically (MongoDB service, Next.js server on port 3000, and cloudflared's `/ready` endpoint; restarts cloudflared after 2 failed checks and records the new URL in `current-url.txt` and `watchdog.log`):
   ```powershell
   $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Argument '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "E:\Freelance\channa-pellet\scripts\watchdog.ps1" -ServerRoot "C:\ProgramData\ChannaServer"'
   $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1) -RepetitionDuration (New-TimeSpan -Days 3650)
   Register-ScheduledTask -TaskName "ChannaPelletWatchdog" -Action $action -Trigger $trigger -User "SYSTEM" -RunLevel Highest -Settings (New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -StartWhenAvailable) -Force
   ```
   An "Error 1033" Cloudflare page means the tunnel momentarily lost its connection to Cloudflare's edge; the watchdog and HTTP/2 transport keep that from lasting.

Quick-tunnel URLs are temporary and change whenever `cloudflared` is restarted (including by the watchdog); if that happens, update `NEXT_PUBLIC_SITE_URL` in `.env.production.local` and rebuild so links in emails/WhatsApp messages use the new URL. For a permanent domain, use a named Cloudflare tunnel (`cloudflared tunnel login` + `cloudflared tunnel create`) or a cloud host.
