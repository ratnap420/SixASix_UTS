/* eslint-disable */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

async function main() {
  // 1) Categories
  const catNames = ["Smartphones", "Laptops", "Audio", "Accessories"];
  const cats = {};
  for (const name of catNames) {
    const c = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    cats[name] = c.id;
  }

  // 2) Products (gambar pakai placehold.co → sudah diizinkan di next.config)
  const demoProducts = [
    {
      title: "AeroPhone X1",
      manufacturer: "Aero",
      price: 4999000,
      inStock: 20,
      rating: 4,
      category: "Smartphones",
      description:
        "Smartphone mid-range dengan layar AMOLED 6.4”, NFC, dan baterai 5000 mAh.",
    },
    {
      title: "ZenBook Pro 14",
      manufacturer: "Zeta",
      price: 18999000,
      inStock: 8,
      rating: 5,
      category: "Laptops",
      description: "Laptop 14” performa tinggi untuk kerja kreatif dan coding.",
    },
    {
      title: "SonicBuds Pro",
      manufacturer: "Sonic",
      price: 1299000,
      inStock: 35,
      rating: 4,
      category: "Audio",
      description: "TWS dengan ANC, low-latency, tahan air IPX4.",
    },
    {
      title: "MagCharge 30W",
      manufacturer: "Volt",
      price: 299000,
      inStock: 50,
      rating: 4,
      category: "Accessories",
      description: "Charger 30W USB-C PD, cocok untuk smartphone & tablet.",
    },
  ];

  for (const p of demoProducts) {
    const slug = slugify(p.title);
    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        title: p.title,
        mainImage: `https://placehold.co/600x600?text=${encodeURIComponent(p.title)}`,
        price: p.price,
        rating: p.rating,
        description: p.description,
        manufacturer: p.manufacturer,
        inStock: p.inStock,
        categoryId: cats[p.category],
      },
    });
  }

  // 3) Users (Credentials Provider kamu pakai hash bcrypt)
  const adminEmail = "admin@example.com";
  const userEmail = "user@example.com";
  const adminPass = await bcrypt.hash("admin123", 10);
  const userPass = await bcrypt.hash("user123", 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, password: adminPass, role: "admin" },
  });

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: { email: userEmail, password: userPass, role: "user" },
  });

  // 4) Sample Order (biar bisa dites di /track-order)
  const p1 = await prisma.product.findFirst({ where: { slug: "aerophone-x1" } });
  const p2 = await prisma.product.findFirst({ where: { slug: "zenbook-pro-14" } });
  const total = (p1?.price ?? 0) * 1 + (p2?.price ?? 0) * 1;

  const order = await prisma.customer_order.create({
    data: {
      name: "Naomi",
      lastname: "Erica",
      phone: "081234567890",
      email: userEmail,
      company: "Singitronic",
      adress: "Jl. Kebon Jeruk 21",
      apartment: "A1",
      postalCode: "40123",
      city: "Bandung",
      country: "ID",
      status: "PENDING", // enum OrderStatus
      total,
      products: {
        create: [
          { productId: p1.id, quantity: 1 },
          { productId: p2.id, quantity: 1 },
        ],
      },
    },
  });

  console.log("\n✅ SEED DONE");
  console.log("   Admin login ->", adminEmail, "/ admin123");
  console.log("   User login  ->", userEmail, "/ user123");
  console.log("   Sample ORDER_ID:", order.id, "\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
