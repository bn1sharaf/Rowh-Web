# روح · Rowh

Arabic-first (RTL) e-commerce store for Rowh: hand-embroidered prayer mats personalised with a name, prayer gift sets, incense burners and gifts. English is available from the language switch.

## What's in this version

- **Storefront**: home page, all-products page, category pages (with filters for name embroidery / in stock / on sale and five sort orders), search, product page and policy pages.
- **Product page**: swipeable gallery on mobile, hover zoom and full-screen viewer on desktop, stock status, variants (colours or options, when a product has them), quantity, add to cart and buy now.
- **Name embroidery**: per-product switch (`embroideryEnabled`) with max length, price, note and extra preparation days. Shoppers turn it on, type the name, see a stitched preview, and the name stays attached to that cart line through checkout and into the order.
- **Cart and checkout**: the browser keeps only what was chosen; prices, stock and totals are always recalculated on the server. Cash on delivery with Saudi mobile validation, shipping fee and free-shipping threshold from settings.
- **Orders**: saved in the database with a unique number (`RW-YYMMDD-NNNN`), stock reserved atomically, then a confirmation page with a pre-filled WhatsApp message (order number, items, embroidered names, customer details, total). The order is saved whether or not the customer sends the message.
- **SEO**: per-page metadata and canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`, Product / BreadcrumbList / Organization structured data, semantic HTML, optimised and lazy-loaded images.

- **Admin dashboard** at `/admin` (Arabic): overview with sales, orders by status, 30-day revenue chart, best sellers, low stock and recent orders; products (bilingual text, multiple images with alt text, colours/options with their own SKU and stock, categories, featured/new flags, per-product name embroidery settings, preparation days, specs, SEO, duplicate, hide, delete); categories (image, description, SEO, visibility, order); orders (search by number, name or phone, filter by status and date, full details with embroidered names highlighted, status changes with history, internal notes, edit delivery details, printable invoice, CSV export, WhatsApp the customer); customers (order history and total spend); inventory (stock per product/option, low-stock alerts, adjustments with a full history); marketing (discount codes, homepage banners, real customer reviews); store settings (name, logo, WhatsApp, social links, announcement, hero text, shipping fee, free-shipping threshold, delivery info, policies); users with roles.
- **Security**: bcrypt passwords, signed httpOnly session cookie (12 h) re-checked against the database on every request, sessions end when the password changes, middleware plus server-side permission checks on every page, action and API route, login rate limiting, validated and re-encoded image uploads, CSV formula-injection protection.

## Stack

Next.js 15 (App Router, server components and server actions) · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL.

## Run it locally

You need a PostgreSQL database: a local one, or a free Neon branch.

```bash
cp .env.example .env   # then put your database URLs in it
npm install
npm run setup      # creates the tables and loads categories, products and settings
npm run admin:create -- you@example.com "Your name" "a-strong-password-10+" OWNER
npm run dev        # store: http://localhost:3000 · dashboard: http://localhost:3000/admin
```

`npm run db:seed` can be run again at any time. It resets the two seeded products to their starting text and prices, and never overwrites settings you changed.

After changing `prisma/schema.prisma`, run `npm run db:migrate -- --name what-changed` to create a migration and commit the new folder under `prisma/migrations/`.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection the app uses (pooled on Neon). |
| `DATABASE_URL_UNPOOLED` | Direct PostgreSQL connection, used by migrations. Same as `DATABASE_URL` when there is no pooler. |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the store (canonical links, sitemap, Open Graph). When it starts with `https://` the admin cookie is marked Secure. |
| `AUTH_SECRET` | Signs admin sessions. At least 32 random characters (`openssl rand -hex 32`). |
| `BLOB_READ_WRITE_TOKEN` | Set by Vercel when a Blob store is connected. Dashboard photo uploads then go to Vercel Blob. |
| `UPLOAD_DIR` | Without Blob: folder for dashboard photo uploads. Keep it outside the code folder so deploys don't remove it. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Optional. On every deploy, makes sure this owner account exists with this password (creates it, or resets the password). Remove `ADMIN_PASSWORD` after signing in so a password changed in the dashboard is kept. |

## Deploying on Vercel

1. Import the repository in Vercel.
2. **Storage → Create Database → Neon (Postgres)**, connected to the project for every environment. This sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. **Storage → Create → Blob**, connected the same way, so photos uploaded from the dashboard are kept. Vercel's own disk is wiped on every deploy.
4. Add `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and for the first deploy `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
5. Deploy. Vercel runs `npm run vercel-build`, which applies migrations, loads the starting catalogue into an empty database, makes sure the `ADMIN_EMAIL` owner account exists, then builds.

On another host, run `npm run db:deploy` before `npm run build`, and either connect Vercel Blob or give `UPLOAD_DIR` a persistent disk.

### Roles

| Role | Can |
| --- | --- |
| Owner | Everything, including users and store settings |
| Manager | Products, categories, orders, inventory, marketing, CSV export, editing customer details |
| Staff | View orders, change their status, add notes; view customers and inventory |

## Store settings

Edited from **Dashboard → Store settings**, stored in the `Setting` table:

`whatsapp` (international format without +), `instagram`, `tiktok`, `announcementAr` / `announcementEn` (use `·` to separate messages), `shippingFee` and `freeShippingThreshold` (in halalas, so 3000 = 30 SAR), `deliveryInfoAr` / `deliveryInfoEn`, and optional `policy_shipping_ar`, `policy_returns_en`, etc. for the policy pages.

## Project layout

```
prisma/            schema, migrations and seed
public/brand/      logo variants made from the official logo
public/products/   product photos
src/app/(store)/   storefront routes: / , /shop, /c/[slug], /p/[slug], /search, /cart, /checkout, /order/[id], /info/[slug]
src/app/admin/     dashboard pages and server actions
src/app/api/admin/ image upload and CSV export
scripts/           create-admin, prepare-db (runs on deploy)
src/app/actions.ts server actions: price cart, create order, newsletter, language
src/components/    UI components
src/lib/           catalogue queries, pricing, validation, settings, i18n
```
