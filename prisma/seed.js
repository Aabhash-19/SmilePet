require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/smilepet";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding shop items...");

  const items = [
    // Food
    {
      name: "Fresh Fish",
      category: "food",
      price: 5,
      description: "A tasty fresh fish. Relieves hunger.",
      imageUrl: "🐟",
      hungerEffect: 25,
      energyEffect: 5,
      happinessEffect: 5,
      cleanlinessEffect: -5,
    },
    {
      name: "Crunchy Carrot",
      category: "food",
      price: 3,
      description: "A healthy and crisp carrot.",
      imageUrl: "🥕",
      hungerEffect: 15,
      energyEffect: 2,
      happinessEffect: 2,
      cleanlinessEffect: 0,
    },
    {
      name: "Deluxe Kibble",
      category: "food",
      price: 12,
      description: "Premium organic pet food. Highly nutritious.",
      imageUrl: "🥩",
      hungerEffect: 60,
      energyEffect: 15,
      happinessEffect: 10,
      cleanlinessEffect: -10,
    },
    // Treats
    {
      name: "Sweet Cookie",
      category: "treat",
      price: 4,
      description: "A delicious cookie. Boosts mood and energy.",
      imageUrl: "🍪",
      hungerEffect: 5,
      energyEffect: 15,
      happinessEffect: 20,
      cleanlinessEffect: -5,
    },
    {
      name: "Rainbow Candy",
      category: "treat",
      price: 6,
      description: "Colorful sugary candy that pets adore.",
      imageUrl: "🍬",
      hungerEffect: 2,
      energyEffect: 20,
      happinessEffect: 25,
      cleanlinessEffect: -8,
    },
    // Toys
    {
      name: "Yarn Ball",
      category: "toy",
      price: 10,
      description: "A soft ball of yarn. Great for playing.",
      imageUrl: "🧶",
      hungerEffect: -10,
      energyEffect: -15,
      happinessEffect: 30,
      cleanlinessEffect: -5,
    },
    {
      name: "Rubber Duck",
      category: "toy",
      price: 15,
      description: "A squeaky yellow duck for entertainment.",
      imageUrl: "🦆",
      hungerEffect: -5,
      energyEffect: -10,
      happinessEffect: 40,
      cleanlinessEffect: 10, // Bath toy!
    },
    // Clothes
    {
      name: "Red Baseball Cap",
      category: "clothes",
      price: 25,
      description: "A sporty cap for a stylish pet.",
      imageUrl: "🧢",
      hungerEffect: 0,
      energyEffect: 0,
      happinessEffect: 15,
      cleanlinessEffect: 0,
    },
    {
      name: "Star Sunglasses",
      category: "clothes",
      price: 40,
      description: "Fabulous star-shaped shades.",
      imageUrl: "😎",
      hungerEffect: 0,
      energyEffect: 0,
      happinessEffect: 25,
      cleanlinessEffect: 0,
    },
    // Accessories
    {
      name: "Golden Crown",
      category: "accessory",
      price: 100,
      description: "A crown worthy of royalty. Massive happiness boost.",
      imageUrl: "👑",
      hungerEffect: 0,
      energyEffect: 0,
      happinessEffect: 60,
      cleanlinessEffect: 0,
    },
    {
      name: "Cozy Bed",
      category: "accessory",
      price: 50,
      description: "A luxurious soft bed. Perfect for resting.",
      imageUrl: "🛏️",
      hungerEffect: 0,
      energyEffect: 40,
      happinessEffect: 20,
      cleanlinessEffect: 10,
    },
  ];

  // Clean existing items
  await prisma.shopItem.deleteMany({});

  // Seed items
  for (const item of items) {
    const created = await prisma.shopItem.create({
      data: item,
    });
    console.log(`Created item: ${created.name} (${created.category})`);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
