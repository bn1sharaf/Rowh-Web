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

Next.js 15 (App Router, server components and server actions) · TypeScript · Tailwind CSS 4 · Prisma 6 · SQLite for development, PostgreSQL for production.

## Run it locally

```bash
cp .env.example .env
npm install
npm run setup      # creates the database and loads categories, products and settings
npm run admin:create -- you@example.com "Your name" "a-strong-password-10+" OWNER
npm run dev        # store: http://localhost:3000 · dashboard: http://localhost:3000/admin
```

`npm run db:seed` can be run again at any time; it updates the seeded products and never overwrites settings you changed.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Database connection. `file:./dev.db` locally, a PostgreSQL URL in production. |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the store (canonical links, sitemap, Open Graph). When it starts with `https://` the admin cookie is marked Secure. |
| `AUTH_SECRET` | Signs admin sessions. At least 32 random characters (`openssl rand -hex 32`). |
| `UPLOAD_DIR` | Folder for images uploaded from the dashboard. On a server, keep it outside the code folder so deploys don't remove it. |

## Deploying

1. Create a PostgreSQL database (Neon, Supabase, Railway or similar).
2. In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
3. Set `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` in the hosting provider (Vercel works out of the box).
4. Run `npx prisma db push && npm run db:seed` once against the production database, then `npm run admin:create -- ...` to create the owner account.
5. Deploy. The build command is `npm run build`.

Uploaded images are written to `UPLOAD_DIR` on disk, so the store needs a host with a persistent disk (a VPS with Node 20+, pm2 and nginx, or Railway/Render with a volume). On serverless hosts such as Vercel, uploads would need moving to object storage first.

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
prisma/            schema and seed
public/brand/      logo variants made from the official logo
public/products/   product photos
src/app/(store)/   storefront routes: / , /shop, /c/[slug], /p/[slug], /search, /cart, /checkout, /order/[id], /info/[slug]
src/app/admin/     dashboard pages and server actions
src/app/api/admin/ image upload and CSV export
scripts/           create-admin
src/app/actions.ts server actions: price cart, create order, newsletter, language
src/components/    UI components
src/lib/           catalogue queries, pricing, validation, settings, i18n
```
