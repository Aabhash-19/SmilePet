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

  const { itemId, quantity = 1 } = req.body;
  if (!itemId) {
    return res.status(400).json({ error: "Missing itemId parameter" });
  }

  const qty = parseInt(quantity);
  if (isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: "Invalid quantity" });
  }

  try {
    const item = await prisma.shopItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      return res.status(404).json({ error: "Shop item not found" });
    }

    // Check last purchase transaction for caps validation
    const lastPurchase = await prisma.transaction.findFirst({
      where: {
        userId,
        transactionType: "purchase",
        referenceId: itemId,
      },
      orderBy: { createdAt: "desc" },
    });

    if (lastPurchase) {
      const lastDate = new Date(lastPurchase.createdAt);
      const now = new Date();
      const isConsumable = item.category === "food" || item.category === "treat" || item.category === "toy";

      if (isConsumable) {
        // Once a day cap
        const isSameDay =
          now.getFullYear() === lastDate.getFullYear() &&
          now.getMonth() === lastDate.getMonth() &&
          now.getDate() === lastDate.getDate();

        if (isSameDay) {
          return res.status(400).json({ error: `You have already purchased "${item.name}" today. Limit is once a day.` });
        }
      } else {
        // Once a week cap (clothes / accessories)
        const diffTime = now.getTime() - lastDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        if (diffDays < 7) {
          const daysRemaining = Math.ceil(7 - diffDays);
          return res.status(400).json({
            error: `Accessories can only be purchased once a week! "${item.name}" will be available again in ${daysRemaining} day${daysRemaining > 1 ? "s" : ""}.`,
          });
        }
      }
    }

    const totalPrice = item.price * qty;

    const wallet = await prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      return res.status(404).json({ error: "Wallet not found" });
    }

    if (wallet.balance < totalPrice) {
      return res.status(400).json({ error: "Insufficient Smile Coins" });
    }

    // Execute purchase transaction
    const result = await prisma.$transaction(async (tx) => {
      // Deduct balance
      const updatedWallet = await tx.wallet.update({
        where: { userId },
        data: {
          balance: { decrement: totalPrice },
        },
      });

      // Log transaction
      await tx.transaction.create({
        data: {
          userId,
          transactionType: "purchase",
          amount: -totalPrice,
          referenceId: item.id,
        },
      });

      // Add to inventory
      const existingInventory = await tx.inventory.findUnique({
        where: {
          userId_itemId: {
            userId,
            itemId: item.id,
          },
        },
      });

      let inventory;
      if (existingInventory) {
        inventory = await tx.inventory.update({
          where: { id: existingInventory.id },
          data: {
            quantity: { increment: qty },
          },
        });
      } else {
        inventory = await tx.inventory.create({
          data: {
            userId,
            itemId: item.id,
            quantity: qty,
            isEquipped: false,
          },
        });
      }

      return { wallet: updatedWallet, inventory };
    });

    await prisma.activityLog.create({
      data: {
        userId,
        activity: "purchase",
        details: `Purchased ${qty}x ${item.name} from the shop for 💰 ${totalPrice} Coins!`,
      },
    });

    return res.status(200).json({
      message: `Successfully purchased ${qty}x ${item.name}!`,
      wallet: result.wallet,
      inventory: result.inventory,
    });
  } catch (error: any) {
    console.error("Purchase error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
