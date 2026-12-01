# CHANNA PELLET — Premium Fish Food E-Commerce Platform

A complete, full-stack aquatic e-commerce web application built for the **CHANNA PELLET** brand (100g net weight fish food pouch) designed specifically for snakehead (*Channa*) species keepers.

---

## 🐟 Brand & Tech Overview

- **Brand:** CHANNA PELLET
- **Flagship Product:** Channa Pellet (100g Resealable Moisture-Lock Pouch)
- **Theme:** Modern Aquatic Dark Theme (Deep Ocean Navy `#050B14`, Cyan/Aqua Neon `#00E5FF`, Metallic Gold `#F59E0B`, White Typography)
- **Frontend:** Next.js (App Router), React 19, Tailwind CSS, Lucide Icons
- **Backend:** Next.js Route Handlers (RESTful API), Node.js, Server-Side Validation
- **Database:** MongoDB & Mongoose (with seamless in-memory fallback for immediate zero-config testing)
- **Security:** bcrypt password hashing, JWT authentication cookies, Admin route guards

---

## 🚀 Quick Start (Running Locally)

### 1. Requirements
- Node.js `v18.0.0` or higher (tested on Node `v24.17.0`)
- npm `v9+`

### 2. Installation
```bash
cd C:\Users\parth\.gemini\antigravity\scratch\channa-pellet
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Default Administrator Credentials

When the website boots up, an administrator account is automatically active:

- **Email:** `admin@channapellet.com`
- **Password:** `Admin@ChannaPellet2026!`
- **Admin Portal URL:** `http://localhost:3000/admin`

*(You can also use the one-click "Fill Admin" button on `/login` to auto-populate these credentials)*

---

## ⚙️ Environment Variables Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

### Key Variables:

| Variable | Description | Default |
|---|---|---|
| `MONGODB_URI` | MongoDB Connection String | `mongodb://localhost:27017/channa_pellet` |
| `JWT_SECRET` | Secret key for JWT session tokens | `channa_pellet_super_secret_jwt_key_2026_aquatic_nutrition` |
| `ADMIN_EMAIL` | Admin account email | `admin@channapellet.com` |
| `ADMIN_PASSWORD` | Admin account password | `Admin@ChannaPellet2026!` |
| `NEXT_PUBLIC_DEFAULT_PRODUCT_PRICE` | Default product price in ₹ | `299` |
| `RAZORPAY_KEY_ID` | Optional online payment gateway key | *(leave empty if not configured)* |
| `STRIPE_PUBLIC_KEY` | Optional Stripe public key | *(leave empty if not configured)* |

> **Graceful Database Fallback:**
> If MongoDB is not running or the connection fails, the application automatically switches to its high-performance in-memory data store. The homepage, product catalog, cart drawer, checkout, and admin dashboard work 100% out of the box without crashing. Once MongoDB credentials are supplied, it seamlessly persists data to MongoDB!

---

## 📸 Product Image Placement

The application includes high-definition vector graphics for the packaging pouch, rear specifications label, and uniform pellets.

To use your own uploaded packaging photo:
1. Place your image file in:
   ```
   C:\Users\parth\.gemini\antigravity\scratch\channa-pellet\public\images\channa-pellet-100g.png
   ```
2. Update the image reference in `lib/store.ts` or through the **Admin Dashboard** (`/admin/products`).

---

## 🧭 Page Routes

- `/` — Homepage (Hero, Featured 100g Product, Benefits, Feeding Guide, Reviews, FAQ, Newsletter)
- `/shop` — Product catalog
- `/product/channa-pellet` — Detailed product page (Gallery, 100g Specs, Feeding instructions, Add to Cart)
- `/cart` — Full shopping cart with shipping calculator
- `/checkout` — Checkout page with COD and address validation
- `/checkout/success/[id]` — Order confirmation
- `/login` & `/register` — Customer & Admin authentication
- `/account` & `/account/orders` — User profile & order history
- `/about` — Brand story & snakehead dietary mission
- `/benefits` — Nutritional benefits overview
- `/faq` — Frequently asked questions
- `/contact` — Contact support form
- `/admin` — Admin Overview (Sales metrics, orders, stock)
- `/admin/products` — Price and stock editor
- `/admin/orders` — Order status updates (Pending, Confirmed, Shipped, Delivered)
- `/admin/users` — Registered users list
