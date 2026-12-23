# BingeBuy

An online store built with Next.js, Tailwind CSS and MySQL. Customers browse and search products, keep a cart, and order with cash on delivery. The shop owner handles orders at `/admin`.

## Getting started

You need Node.js 20.9 or newer and a running MySQL server.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill in your MySQL details and an `ADMIN_PASSWORD`.
3. Create the database and tables: `npm run db:setup`
4. Add sample products from DummyJSON: `npm run db:seed`
5. Start the store: `npm run dev`, then open [http://localhost:3000](http://localhost:3000)

If you already have a `products` table, step 3 leaves it alone and only adds the order tables. Step 4 does nothing when the table already has products.

## Pages

| Page | What it does |
| --- | --- |
| `/` | Top rated products and categories |
| `/products` | All products, with search, filters, sorting and pages |
| `/products/[id]` | One product, with add to cart |
| `/cart` | The cart, saved in the customer's browser |
| `/checkout` | Delivery details and cash on delivery order |
| `/orders/[id]` | Receipt and order status, at a private link |
| `/admin` | Orders for the shop owner, behind `ADMIN_PASSWORD` |

## API

| Request | What it does |
| --- | --- |
| `GET /api/products` | List products. Accepts `search`, `category`, `minPrice`, `maxPrice`, `sort` (`price_asc`, `price_desc`, `rating_desc`), `ids`, `page` and `limit` |
| `GET /api/products/[id]` | Get one product |
| `POST /api/products` | Create a product (admin) |
| `PUT` or `PATCH /api/products/[id]` | Change a product's name or price (admin) |
| `DELETE /api/products/[id]` | Delete a product (admin) |
| `POST /api/orders` | Place an order |

Admin requests need the header `Authorization: Bearer <ADMIN_PASSWORD>`.

## Going live

Run `npm run build` and `npm start`, with the values from `.env.example` set on the server. Serve the site over HTTPS, because the admin sign-in cookie needs it in production.
