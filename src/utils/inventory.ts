import prisma from "./db";

export async function cleanupExpiredItems(userId: string) {
  try {
    const now = new Date();
    // 7 days limit in milliseconds
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Find all expired equipment (clothes and accessory)
    const expiredInventory = await prisma.inventory.findMany({
      where: {
        userId,
        purchasedAt: { lt: sevenDaysAgo },
        item: {
          category: { in: ["clothes", "accessory"] },
        },
      },
      include: {
        item: true,
      },
    });

    if (expiredInventory.length === 0) return;

    // Delete expired inventory rows
    const expiredIds = expiredInventory.map((inv) => inv.id);
    await prisma.inventory.deleteMany({
      where: {
        id: { in: expiredIds },
      },
    });

    // If any of the deleted items were equipped, reduce pet stats proportionately
    const pet = await prisma.pet.findUnique({
      where: { userId },
    });

    if (pet) {
      let affection = pet.affection;
      let happiness = pet.happiness;
      let updated = false;

      for (const inv of expiredInventory) {
        if (inv.isEquipped) {
          const affectionReduction = Math.round(inv.item.price * 0.5);
          affection = Math.max(0, affection - affectionReduction);
          happiness = Math.max(0, happiness - affectionReduction);
          updated = true;
        }
      }

      if (updated) {
        await prisma.pet.update({
          where: { id: pet.id },
          data: { affection, happiness },
        });
      }
    }
  } catch (error) {
    console.error("Error cleaning up expired items:", error);
  }
}
