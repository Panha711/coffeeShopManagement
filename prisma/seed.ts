import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 12);

  await prisma.admin.upsert({
    where: { email: "admin@coffeeshop.local" },
    update: {
      password: passwordHash,
      name: "Shop Admin",
    },
    create: {
      email: "admin@coffeeshop.local",
      password: passwordHash,
      name: "Shop Admin",
    },
  });

  const drinkImages: Record<string, string> = {
    Espresso: "https://images.unsplash.com/photo-1510591509098-4ac660a3d9cc?w=800&q=80",
    Cappuccino: "https://images.unsplash.com/photo-1572442388796-11668a67e3d9?w=800&q=80",
    Latte: "https://images.unsplash.com/photo-1561882468-8940e698785a?w=800&q=80",
    "Cold Brew": "https://images.unsplash.com/photo-1517487881594-278fdf91a6f0?w=800&q=80",
    "Matcha Latte": "https://images.unsplash.com/photo-1515823064-6ae043ad2937?w=800&q=80",
    "Seasonal Special": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
  };

  if ((await prisma.drink.count()) === 0) {
    await prisma.drink.createMany({
      data: [
        {
          name: "Espresso",
          description: "Double shot, rich crema",
          price: 3.5,
          imageUrl: drinkImages.Espresso,
          active: true,
        },
        {
          name: "Cappuccino",
          description: "Espresso, steamed milk, foam",
          price: 4.75,
          imageUrl: drinkImages.Cappuccino,
          active: true,
        },
        {
          name: "Latte",
          description: "Silky steamed milk over espresso",
          price: 5.25,
          imageUrl: drinkImages.Latte,
          active: true,
        },
        {
          name: "Cold Brew",
          description: "Slow-steeped, smooth finish",
          price: 4.5,
          imageUrl: drinkImages["Cold Brew"],
          active: true,
        },
        {
          name: "Matcha Latte",
          description: "Ceremonial grade matcha",
          price: 5.75,
          imageUrl: drinkImages["Matcha Latte"],
          active: true,
        },
        {
          name: "Seasonal Special",
          description: "Rotating limited blend",
          price: 6.0,
          imageUrl: drinkImages["Seasonal Special"],
          active: false,
        },
      ],
    });
  } else {
    // Only fill in a default image when none was uploaded — never overwrite custom photos
    for (const [name, imageUrl] of Object.entries(drinkImages)) {
      await prisma.drink.updateMany({
        where: { name, OR: [{ imageUrl: null }, { imageUrl: "" }] },
        data: { imageUrl },
      });
    }
  }

  if ((await prisma.order.count()) === 0) {
    const activeDrinks = await prisma.drink.findMany({ where: { active: true } });
    if (activeDrinks.length >= 2) {
      const [a, b] = activeDrinks;
      const lineA = Number(a.price) * 2;
      const lineB = Number(b.price);
      await prisma.order.create({
        data: {
          total: lineA + lineB,
          status: "completed",
          items: {
            create: [
              {
                drinkId: a.id,
                quantity: 2,
                size: "medium",
                sugar: "normal",
                unitPrice: a.price,
                lineTotal: lineA,
              },
              {
                drinkId: b.id,
                quantity: 1,
                size: "medium",
                sugar: "normal",
                unitPrice: b.price,
                lineTotal: lineB,
              },
            ],
          },
        },
      });
    }
  }

  console.log("Seed complete. Login: admin@coffeeshop.local / admin123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
