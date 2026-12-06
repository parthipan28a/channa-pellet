# CHANNA PELLET — Full-Stack Aquatic E-Commerce Platform

A full-stack e-commerce web application built for **CHANNA PELLET** (100g moisture-lock fish food pouch) formulated specifically for snakehead (*Channa*) species keepers.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Next.js Route Handlers (Node.js runtime), server-side price/stock validation
- **Database:** MongoDB & Mongoose (`Users`, `Products`, `Orders`, `Notifications`, `Reviews`, `Newsletters`) with graceful in-memory fallback for local dev
- **Authentication & Security:** `bcryptjs` password hashing, `jsonwebtoken` HTTP-only cookie auth (`auth_token`), role-based admin guards on all admin/order endpoints
- **Notifications:** Real-time Admin Dashboard notification bell (10s polling + optional sound alert) + Resend email integration for admin & customer order emails
- **Hosting & CI/CD:** GitHub (`main` branch) → Vercel automatic deployments

---

## Project Location & Quick Start

```powershell
cd C:\Users\parth\Documents\Projects\channa-pellet
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**.

---

## Environment Variables (`.env.local` / Vercel)

Copy `.env.example` to `.env.local` for local development, and configure the same keys in **Vercel → Project Settings → Environment Variables**:

| Variable | Description | Default / Example |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas (production) or local URI | `mongodb+srv://...` |
| `JWT_SECRET` | Required for signing session cookies | Set in every environment; use at least 32 cryptographically random bytes in production and never commit it |
| `ADMIN_EMAIL` | Email for the initial administrator account | Set securely in your environment |
| `ADMIN_PASSWORD` | Password for the initial administrator account | Set securely; never commit it |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (used in metadata & email links) | `https://your-app.vercel.app` |
| `NEXT_PUBLIC_STORE_CURRENCY` | Store currency symbol | `₹` |
| `NEXT_PUBLIC_DEFAULT_PRODUCT_PRICE` | Default product price | `299` |
| `RESEND_API_KEY` | Resend API key for order emails | *(optional; required for live emails)* |
| `EMAIL_FROM` | Verified sender address in Resend | `CHANNA PELLET <onboarding@resend.dev>` |
| `ADMIN_NOTIFICATION_EMAIL` | Admin email to receive new order alerts | `admin@channapellet.com` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Optional Razorpay credentials | *(leave empty until configured)* |

---

## Database Structure

- **Users (`models/User.ts`):** `name`, `email`, `password` (bcrypt hashed), `role` (`user` | `admin`), `phone`
- **Products (`models/Product.ts`):** `name`, `slug`, `price`, `originalPrice`, `weight`, `category`, `stock`, `image`, `specifications`, `feedingInstructions`, `benefits`, `isActive`
- **Orders (`models/Order.ts`):** `orderNumber`, `user`, `customer` (name, email, phone, address, city, state, pincode), `products[]`, `quantities`, `subtotal`, `shipping`, `total` (computed server-side), `paymentMethod`, `paymentStatus`, `orderStatus`
- **Notifications (`models/Notification.ts`):** `type`, `orderId`, `orderNumber`, `title`, `message`, `customerName`, `amount`, `isRead`, `emailStatus` (`sent` | `failed` | `skipped_unconfigured`), `emailError`

---

## API Endpoints

- `GET / POST /api/products` — List products / Create product (Admin only)
- `GET / PUT / DELETE /api/products/[id]` — Get product / Update or Delete product (Admin only)
- `GET / POST /api/orders` — List user's own orders (or all orders for Admin) / Create order with server-side totals, stock decrement, notification & email dispatch
- `GET / PUT /api/orders/[id]` — View order (Owner or Admin) / Update order status (Admin only)
- `GET / PATCH /api/notifications` — List admin notifications & unread count / Mark all read (Admin only)
- `PATCH /api/notifications/[id]` — Mark a notification as read (Admin only)
- `GET /api/admin/stats` — Live revenue, order counts, low-stock count & unread notifications (Admin only)
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`

---

## How to Edit & Deploy Updates Yourself

1. Open `C:\Users\parth\Documents\Projects\channa-pellet` in **VS Code**.
2. Edit code, or manage products/prices/stock/orders directly from `/admin` without touching code.
3. Test locally: `npm run build` and `npm run dev`.
4. Commit and push to GitHub:
   ```powershell
   git add .
   git commit -m "Describe your update"
   git push origin main
   ```
5. Vercel automatically detects the push to `main`, builds the updated site, and deploys it live. Check build logs anytime in your Vercel Dashboard.
