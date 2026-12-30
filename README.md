# MAISON VÉRA

Online store built with Next.js 15 (App Router), React 19, Tailwind CSS v4 and MongoDB (Mongoose).
Live at https://www.codemarkets.shop

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the four required values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

`.env.example` explains every variable. Use a separate database for development.

## Where things are

```text
app/            Pages and API routes (app/api)
  category/     Category pages: /category/<name>
  journal/      Guides; text lives in constants/guides.js
  sitemap.js, robots.js, merchant-feed.xml/
components/     Interface: layout, home, shop, product, cart, content, admin
context/        StoreContext: bag, wishlist, session, admin actions
lib/            Server helpers: auth, catalogue cache, stock, rate limits, email, analytics
models/         Mongoose schemas
utils/          Formatting and price calculation, shared by browser and server
```

## How key parts work

- **Catalogue**: pages are rendered from MongoDB and cached for 60 seconds. Saving in the admin clears the cache at once.
- **Prices**: the server recalculates every order from the database. Amounts sent by the browser are never trusted.
- **Stock**: reserved when an order is placed and returned once if it is cancelled.
- **Payment**: cash on delivery only. There is no online payment gateway.
- **Reviews**: only a signed-in customer with a delivered order for that product can write one.
- **Admin**: `/admin`, for the account in `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Every admin API checks the role itself.
- **Images**: allowed hosts are listed in `constants/imageHosts.mjs`. Other hosts still display, without optimisation.
- **Demo data**: only for an empty development database. Products are marked `[Demo]`.
