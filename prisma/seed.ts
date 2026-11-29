/**
 * Seeds the store with its real catalogue starting point: the categories and the
 * two prayer mats photographed by the brand. Prices, shipping fee and the free
 * shipping threshold are starting values for the owner to confirm.
 * Safe to run more than once (upserts by slug / key).
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { slug: "prayer-mats", nameAr: "سجادات الصلاة", nameEn: "Prayer mats", descriptionAr: "سجادات مبطّنة بشكل المحراب، مطرّزة يدوياً بتفاصيل هادئة تليق بلحظات الصلاة.", descriptionEn: "Padded, arch-shaped prayer mats with calm hand-finished embroidery.", image: "/products/sunbula-1.webp", sortOrder: 1 },
  { slug: "name-embroidered-mats", nameAr: "سجادات مطرزة بالاسم", nameEn: "Name-embroidered mats", descriptionAr: "سجادة صلاة تحمل اسمها. نطرّز الاسم الذي تختارينه لتصبح الهدية لها وحدها.", descriptionEn: "A prayer mat that carries her name, embroidered to make the gift hers alone.", image: "/products/warda-1.webp", sortOrder: 2 },
  { slug: "prayer-gifts", nameAr: "هدايا الصلاة", nameEn: "Prayer gifts", descriptionAr: "أطقم صلاة متناسقة، سجادة وغلاف مصحف بنفس التطريز، جاهزة للإهداء.", descriptionEn: "Matching prayer sets, mat and Quran cover in the same embroidery, ready to gift.", image: "/products/sunbula-3.webp", sortOrder: 3 },
  { slug: "incense-burners", nameAr: "المباخر", nameEn: "Incense burners", descriptionAr: "مباخر أنيقة تُكمل ركن الصلاة برائحة البخور.", descriptionEn: "Elegant burners to complete the prayer corner.", image: "/products/warda-tray.webp", sortOrder: 4 },
  { slug: "gifts-decor", nameAr: "التحف والهدايا", nameEn: "Gifts & décor", descriptionAr: "قطع ديكور وهدايا ناعمة للمناسبات الجميلة.", descriptionEn: "Soft décor pieces and gifts for beautiful occasions.", image: null, sortOrder: 5 },
];

const products = [
  {
    slug: "sunbula-ivory-prayer-mat",
    sku: "RW-MAT-SUN-IV",
    nameAr: "سجادة صلاة سنبلة العاجية مع غلاف مصحف",
    nameEn: "Sunbula ivory prayer mat with Quran cover",
    shortAr: "سجادة مبطّنة بلون عاجي، يزيّنها غصن سنابل وردي مطرّز، ومعها غلاف مصحف بالتطريز نفسه.",
    shortEn: "A padded ivory mat with an embroidered blush wheat branch, paired with a matching Quran cover.",
    descriptionAr:
      "صُمّمت سجادة سنبلة لتكون رفيقة هادئة في كل صلاة. قماشها العاجي الناعم مبطّن ليمنح الركبتين راحة، وحوافها مخيّطة على شكل المحراب، ويتدلّى على زاويتها غصن سنابل بلون وردي مطرّز بخيوط دقيقة.\n\nيأتي معها غلاف مصحف من القماش نفسه وبالتطريز نفسه، لتصبح طقماً متناسقاً يصلح هدية لأمٍّ أو أختٍ أو صديقة في مناسبة تعني لها الكثير. ويمكن تطريز اسمها عليها لتكون لها وحدها.",
    descriptionEn:
      "Sunbula is made to be a calm companion for every prayer. Its soft ivory fabric is padded for comfort, its edges are stitched in the shape of a mihrab arch, and a blush wheat branch is embroidered across the corner.\n\nIt comes with a Quran cover in the same fabric and embroidery, a matching set that makes a thoughtful gift for a mother, sister or friend. Add her name in embroidery to make it hers alone.",
    specs: [
      { labelAr: "اللون", labelEn: "Colour", valueAr: "عاجي مع تطريز وردي", valueEn: "Ivory with blush embroidery" },
      { labelAr: "الشكل", labelEn: "Shape", valueAr: "محراب مقوّس بحواف مبطّنة", valueEn: "Mihrab arch with padded edges" },
      { labelAr: "يشمل", labelEn: "Includes", valueAr: "سجادة صلاة وغلاف مصحف مطرّز مطابق", valueEn: "Prayer mat and matching embroidered Quran cover" },
      { labelAr: "الصنع", labelEn: "Made", valueAr: "مصنوعة يدوياً بحب", valueEn: "Handmade with love" },
    ],
    price: 24900,
    salePrice: null as number | null,
    stock: 12,
    featured: true,
    isNew: true,
    soldCount: 40,
    embroideryEnabled: true,
    embroideryMaxLength: 18,
    embroideryPrice: 0,
    embroideryNoteAr: "نطرّز الاسم بخيط متناسق مع لون التطريز. يحتاج الطلب المطرّز أياماً إضافية للتجهيز.",
    embroideryNoteEn: "The name is embroidered in a thread that matches the design. Embroidered orders need a few extra days.",
    prepDays: 2,
    embroideryPrepDays: 5,
    seoTitleAr: "سجادة صلاة مطرزة بالاسم مع غلاف مصحف | سنبلة العاجية",
    seoTitleEn: "Name-embroidered prayer mat with Quran cover | Sunbula Ivory",
    seoDescAr: "سجادة صلاة فخمة مبطّنة بلون عاجي وتطريز سنابل وردي، مع غلاف مصحف مطابق وإمكانية تطريز الاسم. هدية إسلامية مميزة للمرأة.",
    seoDescEn: "A padded ivory prayer mat with blush wheat embroidery and a matching Quran cover, personalised with her name.",
    keywords: "سجادة صلاة بالاسم, سجادة صلاة مطرزة, هدايا نسائية مميزة, هدايا إسلامية",
    images: [
      { url: "/products/sunbula-1.webp", altAr: "سجادة صلاة سنبلة العاجية مع غلاف المصحف وركن البخور", altEn: "Sunbula ivory prayer mat with Quran cover and incense tray" },
      { url: "/products/sunbula-2.webp", altAr: "سجادة سنبلة كاملة بشكل المحراب من الأعلى", altEn: "Full Sunbula mat in its arch shape, from above" },
      { url: "/products/sunbula-detail.webp", altAr: "تفصيل تطريز غصن السنابل الوردي", altEn: "Close-up of the blush wheat embroidery" },
      { url: "/products/sunbula-3.webp", altAr: "بطاقة روح المرفقة مع الطلب: من روح إليك", altEn: "The Rowh card included with each order" },
    ],
    categories: ["prayer-mats", "name-embroidered-mats", "prayer-gifts"],
  },
  {
    slug: "warda-blush-prayer-mat",
    sku: "RW-MAT-WRD-BL",
    nameAr: "سجادة صلاة وردة الوردية مع غلاف مصحف",
    nameEn: "Warda blush prayer mat with Quran cover",
    shortAr: "سجادة مبطّنة بلون وردي هادئ، تحيط بقوسها أزهار مطرّزة، ومعها غلاف مصحف وحافة مزيّنة بشراشيب.",
    shortEn: "A padded blush mat framed with embroidered rosebuds, with a matching Quran cover and tasselled edge.",
    descriptionAr:
      "سجادة وردة لمن تحب التفاصيل. لونها الوردي الهادئ يحيط به إطار من براعم الورد المطرّزة بالأوراق الخضراء على امتداد القوس والجانبين، وتنتهي بشراشيب بيضاء مجدولة.\n\nمعها غلاف مصحف من القماش نفسه بزهرة مطرّزة، لتكتمل الهدية. أضيفي اسمها بالتطريز لتصبح ذكرى تبقى معها في كل صلاة.",
    descriptionEn:
      "Warda is for someone who notices the details. Its soft blush tone is framed by embroidered rosebuds and green leaves along the arch and sides, finished with twisted white tassels.\n\nA Quran cover in the same fabric with an embroidered rose completes the gift. Add her name to turn it into a keepsake for every prayer.",
    specs: [
      { labelAr: "اللون", labelEn: "Colour", valueAr: "وردي هادئ مع تطريز ورود", valueEn: "Soft blush with rose embroidery" },
      { labelAr: "الشكل", labelEn: "Shape", valueAr: "محراب مقوّس بحافة شراشيب", valueEn: "Mihrab arch with tasselled edge" },
      { labelAr: "يشمل", labelEn: "Includes", valueAr: "سجادة صلاة وغلاف مصحف مطرّز مطابق", valueEn: "Prayer mat and matching embroidered Quran cover" },
      { labelAr: "الصنع", labelEn: "Made", valueAr: "مصنوعة يدوياً بحب", valueEn: "Handmade with love" },
    ],
    price: 26900,
    salePrice: null as number | null,
    stock: 8,
    featured: true,
    isNew: false,
    soldCount: 65,
    embroideryEnabled: true,
    embroideryMaxLength: 18,
    embroideryPrice: 0,
    embroideryNoteAr: "نطرّز الاسم بخيط متناسق مع لون الورود. يحتاج الطلب المطرّز أياماً إضافية للتجهيز.",
    embroideryNoteEn: "The name is embroidered in a thread that matches the roses. Embroidered orders need a few extra days.",
    prepDays: 2,
    embroideryPrepDays: 5,
    seoTitleAr: "سجادة صلاة فخمة وردية مطرزة بالورود | وردة",
    seoTitleEn: "Blush embroidered prayer mat with Quran cover | Warda",
    seoDescAr: "سجادة صلاة فخمة بلون وردي وتطريز ورود يدوي، مع غلاف مصحف وإمكانية تطريز الاسم. هدية مميزة للمصليات.",
    seoDescEn: "A blush prayer mat with hand-finished rose embroidery and matching Quran cover, personalised with her name.",
    keywords: "سجادات صلاة فخمة, سجادة صلاة مطرزة, هدايا للمصليات, هدايا شخصية",
    images: [
      { url: "/products/warda-1.webp", altAr: "سجادة صلاة وردة الوردية مع غلاف المصحف", altEn: "Warda blush prayer mat with Quran cover" },
      { url: "/products/warda-detail.webp", altAr: "تفصيل تطريز براعم الورد على غلاف المصحف", altEn: "Close-up of the rosebud embroidery on the Quran cover" },
      { url: "/products/warda-tray.webp", altAr: "ركن البخور بجانب السجادة", altEn: "The incense corner beside the mat" },
    ],
    categories: ["prayer-mats", "name-embroidered-mats", "prayer-gifts"],
  },
];

const settings: Record<string, string> = {
  storeNameAr: "روح",
  storeNameEn: "Rowh",
  whatsapp: "966510944261",
  instagram: "rwhalrwh0",
  tiktok: "rwhalrwh0",
  announcementAr: "تطريز الاسم متاح على سجادات الصلاة · شحن لجميع مدن المملكة",
  announcementEn: "Name embroidery available on prayer mats · Delivery across Saudi Arabia",
  shippingFee: "3000",
  freeShippingThreshold: "40000",
  deliveryInfoAr: "يصل الطلب خلال ٣ إلى ٧ أيام عمل حسب المدينة.",
  deliveryInfoEn: "Orders arrive in 3 to 7 working days depending on the city.",
};

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  const cats = await prisma.category.findMany();
  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  for (const p of products) {
    const { images, categories: catSlugs, specs, ...data } = p;
    const row = { ...data, specs: JSON.stringify(specs) };
    const product = await prisma.product.upsert({ where: { slug: p.slug }, update: row, create: row });
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: images.map((img, i) => ({ ...img, productId: product.id, sortOrder: i })),
    });
    await prisma.productCategory.deleteMany({ where: { productId: product.id } });
    await prisma.productCategory.createMany({
      data: catSlugs.map((s) => ({ productId: product.id, categoryId: bySlug[s] })),
    });
  }

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`Seeded ${categories.length} categories, ${products.length} products, ${Object.keys(settings).length} settings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
