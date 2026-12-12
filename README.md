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

## Node.js & MongoDB Backend Integration
Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in `.env.local` to connect `services/api.js` (Axios client with JWT Bearer interceptor) directly to your Express + Mongoose REST API.
