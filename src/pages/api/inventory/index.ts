import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../utils/db";
import { getUserIdFromRequest } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Clean up expired accessories/clothes (7-day cap)
    const { cleanupExpiredItems } = await import("../../../utils/inventory");
    await cleanupExpiredItems(userId);

    const inventory = await prisma.inventory.findMany({
      where: { userId },
      include: {
        item: true,
      },
    });

    return res.status(200).json({ inventory });
  } catch (error: any) {
    console.error("Inventory fetch error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
