# روح · Rowh

Arabic-first (RTL) e-commerce store for Rowh: hand-embroidered prayer mats personalised with a name, prayer gift sets, incense burners and gifts. English is available from the language switch.

## What's in this version

- **Storefront**: home page, all-products page, category pages (with filters for name embroidery / in stock / on sale and five sort orders), search, product page and policy pages.
- **Product page**: swipeable gallery on mobile, hover zoom and full-screen viewer on desktop, stock status, variants (colours or options, when a product has them), quantity, add to cart and buy now.
- **Name embroidery**: per-product switch (`embroideryEnabled`) with max length, price, note and extra preparation days. Shoppers turn it on, type the name, see a stitched preview, and the name stays attached to that cart line through checkout and into the order.
- **Cart and checkout**: the browser keeps only what was chosen; prices, stock and totals are always recalculated on the server. Cash on delivery with Saudi mobile validation, shipping fee and free-shipping threshold from settings.
- **Orders**: saved in the database with a unique number (`RW-YYMMDD-NNNN`), stock reserved atomically, then a confirmation page with a pre-filled WhatsApp message (order number, items, embroidered names, customer details, total). The order is saved whether or not the customer sends the message.
- **SEO**: per-page metadata and canonical URLs, Open Graph, `sitemap.xml`, `robots.txt`, Product / BreadcrumbList / Organization structured data, semantic HTML, optimised and lazy-loaded images.

The admin dashboard is the next milestone. The database schema already holds everything it will edit (products, categories, variants, orders and statuses, settings such as the WhatsApp number and shipping fees).

## Stack

Next.js 15 (App Router, server components and server actions) · TypeScript · Tailwind CSS 4 · Prisma 6 · SQLite for development, PostgreSQL for production.

## Run it locally

```bash
cp .env.example .env
npm install
npm run setup      # creates the database and loads categories, products and settings
npm run dev        # http://localhost:3000
```

`npm run db:seed` can be run again at any time; it updates the seeded products and never overwrites settings you changed.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Database connection. `file:./dev.db` locally, a PostgreSQL URL in production. |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the store (canonical links, sitemap, Open Graph). |

## Deploying

1. Create a PostgreSQL database (Neon, Supabase, Railway or similar).
2. In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
3. Set `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` in the hosting provider (Vercel works out of the box).
4. Run `npx prisma db push && npm run db:seed` once against the production database.
5. Deploy. The build command is `npm run build`.

## Store settings

Stored in the `Setting` table (editable from the admin dashboard once it lands, or with `npx prisma studio` until then):

`whatsapp` (international format without +), `instagram`, `tiktok`, `announcementAr` / `announcementEn` (use `·` to separate messages), `shippingFee` and `freeShippingThreshold` (in halalas, so 3000 = 30 SAR), `deliveryInfoAr` / `deliveryInfoEn`, and optional `policy_shipping_ar`, `policy_returns_en`, etc. for the policy pages.

## Project layout

```
prisma/            schema and seed
public/brand/      logo variants made from the official logo
public/products/   product photos
src/app/           routes: / , /shop, /c/[slug], /p/[slug], /search, /cart, /checkout, /order/[id], /info/[slug]
src/app/actions.ts server actions: price cart, create order, newsletter, language
src/components/    UI components
src/lib/           catalogue queries, pricing, validation, settings, i18n
```
