import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../utils/db";
import { getUserIdFromRequest } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { inventoryId, action } = req.body; // action: 'use' | 'equip' | 'unequip'
  if (!inventoryId || !action) {
    return res.status(400).json({ error: "Missing inventoryId or action parameters" });
  }

  try {
    const inventory = await prisma.inventory.findFirst({
      where: {
        id: inventoryId,
        userId,
      },
      include: {
        item: true,
      },
    });

    if (!inventory) {
      return res.status(404).json({ error: "Inventory item not found" });
    }

    const pet = await prisma.pet.findUnique({
      where: { userId },
    });

    if (!pet) {
      return res.status(404).json({ error: "You do not have a pet to use this item on. Adopt one first!" });
    }

    const item = inventory.item;
    const isConsumable = item.category === "food" || item.category === "treat" || item.category === "toy";

    let message = "";
    let updatedPet = pet;
    let remainingInventory = inventory;

    if (isConsumable) {
      if (action !== "use") {
        return res.status(400).json({ error: "Consumable items can only be 'used' (consumed)" });
      }

      // Execute consumable usage in a transaction
      const transactionResult = await prisma.$transaction(async (tx) => {
        // 1. Decrement inventory
        let updatedInv = null;
        if (inventory.quantity > 1) {
          updatedInv = await tx.inventory.update({
            where: { id: inventory.id },
            data: { quantity: { decrement: 1 } },
            include: { item: true },
          });
        } else {
          await tx.inventory.delete({
            where: { id: inventory.id },
          });
        }

        // 2. Modify pet stats (Proportional to price)
        const isFood = item.category === "food" || item.category === "treat";
        const hungerReduction = isFood ? Math.round(item.price * 3) : 0;
        const energyBoost = Math.round(item.price * 1.25);
        const affectionBoost = Math.round(item.price * 1.0);
        const happinessBoost = Math.round(item.price * 0.5);

        let hunger = Math.max(0, pet.hunger - hungerReduction); // Inverted hunger decreases on feeding
        let energy = Math.min(100, pet.energy + energyBoost);
        let cleanliness = Math.max(0, Math.min(100, pet.cleanliness + item.cleanlinessEffect));
        let affection = Math.min(100, pet.affection + affectionBoost);
        let happiness = Math.min(100, pet.happiness + happinessBoost);

        // Grant XP for feeding
        let xpGain = 10;
        let level = pet.level;
        let experience = pet.experience + xpGain;
        const xpNeeded = level * 100;
        let leveledUp = false;

        if (experience >= xpNeeded) {
          experience -= xpGain; // Wait, xpNeeded calculation wraps. But standard level increase is fine. Let's keep the exact original check:
          experience = pet.experience + xpGain;
          if (experience >= xpNeeded) {
            experience -= xpNeeded;
            level += 1;
            leveledUp = true;
          }
        }

        const newPet = await tx.pet.update({
          where: { id: pet.id },
          data: {
            hunger,
            energy,
            cleanliness,
            affection,
            level,
            experience,
            happiness,
          },
        });

        return { pet: newPet, inventory: updatedInv, leveledUp };
      });

      updatedPet = transactionResult.pet;
      remainingInventory = transactionResult.inventory as any;
      message = `Fed ${item.name} to ${pet.name}! Stats updated.`;
      if (transactionResult.leveledUp) {
        message += ` Level Up! ${pet.name} is now level ${updatedPet.level}!`;
      }
    } else {
      // Equipment (clothes or accessory)
      if (action === "use") {
        return res.status(400).json({ error: "Wearable items cannot be used, only equipped or unequipped" });
      }

      if (action === "equip") {
        if (inventory.isEquipped) {
          return res.status(400).json({ error: "This item is already equipped!" });
        }

        // Equip item inside a transaction
        const equipResult = await prisma.$transaction(async (tx) => {
          // 1. Unequip any other items in the same category
          const equippedInSameCategory = await tx.inventory.findMany({
            where: {
              userId,
              isEquipped: true,
              item: {
                category: item.category,
              },
            },
          });

          for (const eq of equippedInSameCategory) {
            await tx.inventory.update({
              where: { id: eq.id },
              data: { isEquipped: false },
            });
          }

          // 2. Equip current item
          const updatedInv = await tx.inventory.update({
            where: { id: inventory.id },
            data: { isEquipped: true },
            include: { item: true },
          });

          // 3. Apply stats boost proportional to price (equipping accessory boosts affection & happiness)
          const affectionBoost = Math.round(item.price * 0.5);
          const happinessBoost = Math.round(item.price * 0.5);
          const affection = Math.min(100, pet.affection + affectionBoost);
          const happiness = Math.min(100, pet.happiness + happinessBoost);

          const newPet = await tx.pet.update({
            where: { id: pet.id },
            data: { affection, happiness },
          });

          return { pet: newPet, inventory: updatedInv };
        });

        updatedPet = equipResult.pet;
        remainingInventory = equipResult.inventory;
        message = `Equipped ${item.name} on ${pet.name}! They look adorable.`;
      } else if (action === "unequip") {
        if (!inventory.isEquipped) {
          return res.status(400).json({ error: "This item is not equipped!" });
        }

        const unequipResult = await prisma.$transaction(async (tx) => {
          const updatedInv = await tx.inventory.update({
            where: { id: inventory.id },
            data: { isEquipped: false },
            include: { item: true },
          });

          // Unequipping reduces affection proportional to price
          const affectionBoost = Math.round(item.price * 0.5);
          const happinessBoost = Math.round(item.price * 0.5);
          const affection = Math.max(0, pet.affection - affectionBoost);
          const happiness = Math.max(0, pet.happiness - happinessBoost);

          const newPet = await tx.pet.update({
            where: { id: pet.id },
            data: { affection, happiness },
          });

          return { pet: newPet, inventory: updatedInv };
        });

        updatedPet = unequipResult.pet;
        remainingInventory = unequipResult.inventory;
        message = `Unequipped ${item.name} from ${pet.name}.`;
      }
    }

    await prisma.activityLog.create({
      data: {
        userId,
        activity: action,
        details: message,
      },
    });

    return res.status(200).json({
      message,
      pet: updatedPet,
      inventory: remainingInventory,
    });
  } catch (error: any) {
    console.error("Inventory use error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
