# روح ROWH · متجر سجادات الصلاة والهدايا

متجر إلكتروني عربي (RTL) لسجادات الصلاة المطرزة بالاسم والهدايا الإسلامية، مع لوحة تحكم كاملة.

- **الواجهة:** الرئيسية، التصنيفات مع التصفية والترتيب، صفحة المنتج مع معرض صور وتكبير، تخصيص التطريز بالاسم مع معاينة، السلة، إتمام الطلب، صفحة تأكيد الطلب، البحث، صفحات السياسات.
- **الدفع:** عند الاستلام فقط. بعد حفظ الطلب في قاعدة البيانات يُفتح واتساب برسالة جاهزة فيها رقم الطلب والمنتجات وأسماء التطريز والبيانات والإجمالي. الطلب محفوظ حتى لو لم تُرسل الرسالة.
- **لوحة التحكم `/admin`:** الإحصائيات والرسم البياني، المنتجات (إضافة، تعديل، نسخ، حذف، صور متعددة، ألوان، SEO، التطريز لكل منتج)، التصنيفات، الطلبات (بحث، فلترة، تغيير الحالة، ملاحظات داخلية، تعديل بيانات العميلة، طباعة الفاتورة، تصدير CSV)، العملاء، المخزون مع سجل الحركة، أكواد الخصم والبانرات والتقييمات، إعدادات المتجر، المستخدمون والصلاحيات.
- **SEO:** عناوين ووصف لكل صفحة، روابط canonical، Open Graph، بيانات منظمة (Product, Offer, BreadcrumbList, Store)، `sitemap.xml` و `robots.txt`، صور WebP/AVIF بتحميل كسول.

## التقنيات

Next.js 15 (App Router) · React 19 · Prisma 6 · SQLite · Tailwind CSS 3 · جلسات JWT موقّعة بكوكي httpOnly · bcrypt لكلمات المرور · sharp لضغط الصور.

## التشغيل محلياً

```bash
npm install
cp .env.example .env        # ثم عدّلي القيم
npx prisma db push          # ينشئ قاعدة البيانات
npm run db:seed             # التصنيفات والمنتجين الحقيقيين والبانر
npm run admin:create -- owner@example.com "اسمك" "كلمة-مرور-قوية-١٠-أحرف" OWNER
npm run dev                 # http://localhost:3000  و  /admin
```

## متغيرات البيئة

| المتغير | الوصف |
|---|---|
| `DATABASE_URL` | مسار ملف SQLite، مثل `file:./prod.db` (نسبي لمجلد `prisma/`) |
| `AUTH_SECRET` | مفتاح توقيع الجلسات، ٣٢ حرفاً على الأقل (`openssl rand -hex 32`) |
| `SITE_URL` | رابط الموقع النهائي، يُقرأ وقت البناء، فأعيدي البناء إذا تغيّر |
| `UPLOAD_DIR` | مجلد الصور المرفوعة، يُفضّل خارج مجلد الكود |

## النشر على خادم VPS (مثل Hostinger VPS أو أي Ubuntu)

يحتاج المتجر خادماً يشغّل Node.js باستمرار، لأن فيه قاعدة بيانات وطلبات تُحفظ على الخادم. الاستضافة المشتركة للملفات الثابتة لا تكفي.

```bash
# 1) على الخادم: Node 20+ و git و nginx و sqlite3
sudo apt update && sudo apt install -y git nginx sqlite3
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2

# 2) الكود
git clone https://github.com/bn1sharaf/Rowh-Web.git /var/www/rowh && cd /var/www/rowh
cp .env.example .env && nano .env
sudo mkdir -p /var/rowh/uploads && sudo chown -R $USER /var/rowh

# 3) قاعدة البيانات ثم البناء (البناء يقرأ قاعدة البيانات، فأنشئيها أولاً)
npm ci
npx prisma db push
npm run db:seed
npm run admin:create -- owner@example.com "الاسم" "كلمة-مرور-قوية" OWNER
npm run build

# 4) التشغيل الدائم
pm2 start ecosystem.config.cjs && pm2 save && pm2 startup
```

إعداد nginx (`/etc/nginx/sites-available/rowh`):

```nginx
server {
  server_name rowh.sa www.rowh.sa;
  client_max_body_size 25m;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

ثم `sudo ln -s /etc/nginx/sites-available/rowh /etc/nginx/sites-enabled/ && sudo nginx -s reload` وشهادة SSL مجانية: `sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx`.

**تحديث الموقع لاحقاً:** `git pull && npm ci && npx prisma db push && npm run build && pm2 restart rowh`

**النسخ الاحتياطي اليومي:** `crontab -e` ثم أضيفي `0 3 * * * /var/www/rowh/scripts/backup.sh`

## إدارة الحسابات

- أول حساب يُنشأ من الطرفية بالأمر `npm run admin:create`. بعدها تُضاف بقية الحسابات من **لوحة التحكم ← المستخدمون**.
- **المالكة:** كل الصلاحيات. **مديرة المتجر:** المنتجات والتصنيفات والمخزون والتسويق والطلبات. **موظفة الطلبات:** الطلبات والعملاء فقط.
- نسيتِ كلمة المرور؟ شغّلي `npm run admin:create` بنفس البريد وكلمة مرور جديدة.

## ملاحظات قبل الإطلاق

- راجعي **أسعار المنتجين** (199 و 229 ر.س أسعار مبدئية) وأوصافهما والكميات من لوحة التحكم.
- رقم واتساب وحسابات التواصل مأخوذة من بطاقة روح (`0510944261` و `@rwhalrwh0`). تأكدي منها في **الإعدادات ← التواصل**.
- قسم التقييمات في الرئيسية يظهر فقط بعد إضافة تقييمات حقيقية من **التسويق ← تقييمات العملاء**.
- تصنيفا «المباخر» و«التحف والهدايا» فارغان حتى تضيفي منتجاتهما بصورها الحقيقية.
- صور الأجواء (الواجهة، التطريز، الهدية، البخور) مولّدة بالذكاء الاصطناعي عبر Magnific. صور المنتجات كلها حقيقية.

## البنية

```
prisma/schema.prisma      نموذج البيانات (منتجات، ألوان، طلبات، عملاء، مخزون، كوبونات…)
src/app/(store)/          صفحات المتجر
src/app/admin/            لوحة التحكم (محمية بـ middleware + فحص صلاحيات في كل إجراء)
src/app/api/              واجهات: products, categories, quote, orders, newsletter, admin/*
src/lib/orders.ts         تسعير الطلب على الخادم، الخصم، الشحن، خصم المخزون، رسالة واتساب
```
