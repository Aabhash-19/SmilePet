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
    const sessions = await prisma.smileSession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sessionsToday = await prisma.smileSession.findMany({
      where: {
        userId,
        createdAt: { gte: today },
        coinsEarned: { gt: 0 },
      },
    });

    const dailyLimit = 5;
    const remainingEarns = Math.max(0, dailyLimit - sessionsToday.length);

    return res.status(200).json({
      sessions,
      dailyStats: {
        dailyLimit,
        earnedCountToday: sessionsToday.length,
        remainingEarns,
      },
    });
  } catch (error: any) {
    console.error("Smile history error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
