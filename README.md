# MAISON VÉRA — Modern Luxury E-Commerce Platform

A production-ready, fully responsive international e-commerce storefront and executive Admin Studio built with **Next.js (App Router)**, **React 19**, **Tailwind CSS v4**, **JavaScript**, **Framer Motion**, **React Hook Form**, **Lucide React**, and **Axios**.

## Architecture

```text
ecommerce/
├── app/
│   ├── api/                 # Next.js API endpoints (/api/products, /api/newsletter)
│   ├── about/               # Brand heritage, shipping/returns policies & concierge contact
│   ├── account/             # Member profile, order history, saved addresses CRUD & wishlist
│   ├── admin/               # Dedicated Admin Studio Dashboard (KPIs, analytics, full CRUD)
│   ├── cart/                # Dedicated shopping bag with shipping tiers & promo codes
│   ├── checkout/            # Validated multi-step checkout & order confirmation receipt
│   ├── forgot-password/     # Password recovery flow
│   ├── login/               # Authentication + 1-click VIP Client & Admin demo sign-in
│   ├── product/[slug]/      # Dynamic SEO product details, gallery, variants & live reviews
│   ├── register/            # Member registration flow
│   ├── shop/                # Filterable catalog (category, price, brand, rating, stock, sort, grid/list)
│   └── wishlist/            # Saved shortlist with batch add-to-bag
├── components/              # Reusable UI, layout, product, cart, shop, home & admin modules
├── constants/               # Initial curated catalog, categories, coupons, analytics & orders
├── context/                 # Hydrated persistent StoreContext (Cart, Wishlist, Auth, Admin CRUD)
├── hooks/                   # Custom hooks (useDebounce)
├── public/                  # Brand icon & static assets
├── services/                # Axios REST client ready for Node.js/Express + MongoDB API
└── utils/                   # Currency, discount, slug, and promo code calculators
```

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Demo Promo Codes
- `VERA20` — 20% off orders over ₹4,999
- `WELCOME10` — 10% off any order
- `LUXE1000` — ₹1,000 flat discount on orders over ₹9,999
- `FREESHIP` — Complimentary Express Shipping

## MongoDB Database Configuration
All products, categories, orders, inventory adjustments, and newsletter subscribers are managed via **MongoDB + Mongoose** through Next.js App Router API routes (`/api/products`, `/api/products/[id]`, `/api/products/seed`, `/api/categories`, `/api/orders`, `/api/newsletter`).

1. Open `.env.local` and set your MongoDB connection string (MongoDB Atlas or local MongoDB):
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/maison-vera?retryWrites=true&w=majority
   ```
2. Visit `/admin` → **Products (CRUD)** to create, edit, restock, delete, or 1-click seed products directly into MongoDB.
