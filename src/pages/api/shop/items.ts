import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../utils/db";

import { getUserIdFromRequest } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const userId = getUserIdFromRequest(req);
    const items = await prisma.shopItem.findMany();

    let itemsWithPurchases = items.map(item => ({
      ...item,
      lastPurchasedAt: null as string | null
    }));

    if (userId) {
      const purchases = await prisma.transaction.findMany({
        where: {
          userId,
          transactionType: "purchase",
        },
        orderBy: { createdAt: "desc" },
      });

      itemsWithPurchases = items.map(item => {
        const itemPurchase = purchases.find(p => p.referenceId === item.id);
        return {
          ...item,
          lastPurchasedAt: itemPurchase ? itemPurchase.createdAt.toISOString() : null,
        };
      });
    }

    return res.status(200).json({ items: itemsWithPurchases });
  } catch (error: any) {
    console.error("Shop items fetch error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
