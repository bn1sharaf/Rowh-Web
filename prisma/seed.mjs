// Seeds categories, the two real Rowh products, and default content.
// Safe to re-run: it upserts by slug and never deletes your data.
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const categories = [
  { slug: "embroidered-prayer-mats", name: "سجادات مطرزة بالاسم", sortOrder: 1, image: "/media/mat-ivory-2.webp", description: "سجادة صلاة تحمل اسمها مطرزاً بخيوط متينة. أجمل هدية لأمك وأختك وصديقتك، تُصنع خصيصاً لها وتصلها مغلفة.", seoTitle: "سجادة صلاة بالاسم | سجادات صلاة مطرزة بالاسم", seoDescription: "سجادة صلاة مطرزة بالاسم، مخمل ناعم وتطريز متقن وتغليف جاهز للإهداء. اطلبيها الآن والدفع عند الاستلام في جميع مدن السعودية." },
  { slug: "prayer-mats", name: "سجادات الصلاة", sortOrder: 2, image: "/media/mat-rose-1.webp", description: "سجادات صلاة فخمة من المخمل الناعم بحشوة مريحة وتطريز ناعم، بألوان هادئة تليق بركن صلاتك.", seoTitle: "سجادات صلاة فخمة ومريحة", seoDescription: "تشكيلة سجادات صلاة فخمة بقماش مخملي وحشوة مريحة وتطريز أنيق. الدفع عند الاستلام." },
  { slug: "prayer-gifts", name: "هدايا الصلاة", sortOrder: 3, image: "/media/mat-ivory-card.webp", description: "هدايا للمصليات تجمع السجادة والغلاف والبطاقة في قطعة واحدة جاهزة للإهداء، لرمضان والعيد والمناسبات.", seoTitle: "هدايا الصلاة | هدايا إسلامية للمصليات", seoDescription: "هدايا إسلامية ونسائية مميزة: سجادات صلاة مطرزة وأطقم صلاة مغلفة وجاهزة للإهداء." },
  { slug: "incense-burners", name: "المباخر", sortOrder: 4, image: "/media/smoke.webp", description: "مباخر أنيقة تكمل ركن الصلاة وتضيف للبيت دفئاً ورائحة طيبة.", seoTitle: "مباخر فخمة وأنيقة", seoDescription: "مباخر فخمة بتصاميم هادئة تناسب ركن الصلاة والضيافة، هدية مميزة للبيت." },
  { slug: "gifts-decor", name: "التحف والهدايا", sortOrder: 5, image: "/media/gift.webp", description: "قطع ديكور وهدايا مختارة بعناية لمن تحبين، بلمسة هادئة تناسب كل بيت.", seoTitle: "تحف وهدايا نسائية مميزة", seoDescription: "هدايا نسائية مميزة وتحف منزلية أنيقة من روح، مغلفة وجاهزة للإهداء." },
];

const products = [
  {
    slug: "sajadat-sunbula-ivory",
    name: "سجادة صلاة «سنبلة» العاجية",
    sku: "RW-MAT-SUN-IV",
    shortDescription: "مخمل عاجي ناعم مطرز بأغصان السنبلة الوردية، مع قطعة مطابقة بنفس التطريز.",
    description: "سجادة صلاة بقماش مخملي عاجي ناعم وحشوة مبطنة مريحة، يزينها غصن سنبلة مطرز بخيوط وردية وأوراق خضراء داكنة عند رأس السجادة. تأتي معها قطعة مطابقة مطرزة بنفس النقشة، وتُغلف مع بطاقة من روح لتكون جاهزة للإهداء.\n\nيمكنك إضافة اسمها مطرزاً لتصبح سجادتها هي، تتذكرك كلما وقفت عليها.",
    specs: [{ label: "الخامة", value: "مخمل ناعم مع حشوة مبطنة" }, { label: "اللون", value: "عاجي مع تطريز وردي" }, { label: "الشكل", value: "قوس المحراب" }, { label: "يشمل", value: "السجادة + قطعة مطابقة + بطاقة إهداء" }, { label: "العناية", value: "غسيل يدوي بماء بارد" }],
    price: 199, stock: 12, featured: true, isNew: true,
    embroideryEnabled: true, embroideryPrice: 0, embroideryMaxLength: 18, prepDays: 3,
    embroideryInstructions: "يُطرّز الاسم بالخيط الوردي ليتناسق مع النقشة. اكتبيه كما تريدينه تماماً.",
    seoTitle: "سجادة صلاة مطرزة بالاسم عاجية «سنبلة»", seoDescription: "سجادة صلاة فخمة من المخمل العاجي مطرزة بأغصان وردية، مع إمكانية تطريز الاسم وتغليف هدية. الدفع عند الاستلام.",
    keywords: "سجادة صلاة بالاسم, سجادة صلاة مطرزة, سجادات صلاة فخمة, هدايا نسائية مميزة, هدايا إسلامية",
    categories: ["embroidered-prayer-mats", "prayer-mats", "prayer-gifts"],
    images: [["/media/mat-ivory-2.webp", "سجادة صلاة عاجية مطرزة بغصن سنبلة وردي مع قطعة مطابقة وبطاقة روح"], ["/media/mat-ivory-1.webp", "سجادة صلاة عاجية بشكل المحراب من الأعلى مع التطريز الوردي"], ["/media/mat-ivory-card.webp", "بطاقة إهداء من روح مع سجادة الصلاة العاجية"]],
  },
  {
    slug: "sajadat-jouri-rose",
    name: "سجادة صلاة «جوري» الوردية",
    sku: "RW-MAT-JOU-RS",
    shortDescription: "مخمل وردي هادئ تحيط به ورود جوري مطرزة، مع غلاف مصحف مطرز مطابق وأطراف شراشيب بيضاء.",
    description: "سجادة صلاة بلون وردي ترابي هادئ، تحيط بإطارها ورود جوري مطرزة بدرجات الوردي والأبيض مع أوراق خضراء. حشوتها المبطنة مريحة للسجود، وتنتهي بأطراف شراشيب بيضاء. يأتي معها غلاف مصحف مطرز بنفس الورود.\n\nقطعة تليق بهدية الأم والعروس، وتضفي على ركن الصلاة نعومة ودفئاً.",
    specs: [{ label: "الخامة", value: "مخمل ناعم مع حشوة مبطنة" }, { label: "اللون", value: "وردي ترابي" }, { label: "التطريز", value: "ورود جوري حول الإطار" }, { label: "يشمل", value: "السجادة + غلاف مصحف مطرز + بطاقة إهداء" }, { label: "العناية", value: "غسيل يدوي بماء بارد" }],
    price: 229, stock: 8, featured: true, isNew: true,
    embroideryEnabled: false, embroideryPrice: 0, embroideryMaxLength: 18, prepDays: 2,
    seoTitle: "سجادة صلاة فخمة وردية مطرزة بالورود «جوري»", seoDescription: "سجادة صلاة مخمل وردية مطرزة بورود الجوري مع غلاف مصحف مطابق، هدية فخمة للأم والعروس. الدفع عند الاستلام.",
    keywords: "سجادات صلاة فخمة, سجادة صلاة مطرزة, هدايا للمصليات, هدايا إسلامية, هدية الأم",
    categories: ["prayer-mats", "prayer-gifts"],
    images: [["/media/mat-rose-1.webp", "سجادة صلاة وردية مطرزة بورود الجوري مع غلاف مصحف مطابق"]],
  },
];

const settingsDefaults = {}; // defaults live in src/lib/settings.ts; only overrides are stored

async function main() {
  for (const c of categories) await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  for (const p of products) {
    const exists = await db.product.findUnique({ where: { slug: p.slug } });
    if (exists) continue;
    const { categories: cats, images, specs, ...data } = p;
    await db.product.create({
      data: {
        ...data,
        specs: JSON.stringify(specs),
        categories: { connect: cats.map((slug) => ({ slug })) },
        images: { create: images.map(([url, alt], i) => ({ url, alt, sortOrder: i })) },
        stockAdjustments: { create: { change: data.stock, resulting: data.stock, reason: "رصيد افتتاحي", by: "seed" } },
      },
    });
  }
  await db.banner.upsert({
    where: { id: "seed-banner-gift" },
    update: {},
    create: { id: "seed-banner-gift", placement: "PROMO", title: "هدية جاهزة من أول نظرة", subtitle: "كل طلب يُغلف مع بطاقة من روح، فقط اكتبي في الملاحظات لمن الهدية.", image: "/media/gift.webp", link: "/category/prayer-gifts", ctaLabel: "تسوقي هدايا الصلاة", sortOrder: 1 },
  });
  void settingsDefaults;
  console.log("Seed complete.");
}
main().finally(() => db.$disconnect());
