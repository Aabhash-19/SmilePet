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

  const {
    smileScore,
    mouthCurvatureScore,
    symmetryScore,
    cheekScore,
    eyeScore,
    confidenceScore,
  } = req.body;

  if (
    smileScore === undefined ||
    mouthCurvatureScore === undefined ||
    symmetryScore === undefined ||
    cheekScore === undefined ||
    eyeScore === undefined ||
    confidenceScore === undefined
  ) {
    return res.status(400).json({ error: "Missing required smile metrics" });
  }

  // Validate values are numbers and within bounds (0 to 10)
  const scoreVal = parseFloat(smileScore);
  if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > 10) {
    return res.status(400).json({ error: "Invalid smile score value" });
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Anti-cheat limit: count sessions that earned coins today
    const sessionsToday = await prisma.smileSession.findMany({
      where: {
        userId,
        createdAt: { gte: today },
        coinsEarned: { gt: 0 },
      },
    });

    const dailyLimit = 5;
    const remainingEarns = Math.max(0, dailyLimit - sessionsToday.length);

    let coinsEarned = 0;
    if (remainingEarns > 0) {
      if (scoreVal < 3) coinsEarned = 2;
      else if (scoreVal < 5) coinsEarned = 5;
      else if (scoreVal < 7) coinsEarned = 10;
      else if (scoreVal < 9) coinsEarned = 15;
      else coinsEarned = 20;
    }

    // Save session and update wallet in a transaction (only if coinsEarned > 0)
    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.smileSession.create({
        data: {
          userId,
          smileScore: scoreVal,
          mouthCurvatureScore: parseFloat(mouthCurvatureScore),
          symmetryScore: parseFloat(symmetryScore),
          cheekScore: parseFloat(cheekScore),
          eyeScore: parseFloat(eyeScore),
          confidenceScore: parseFloat(confidenceScore),
          coinsEarned,
        },
      });

      let updatedWallet = null;
      if (coinsEarned > 0) {
        updatedWallet = await tx.wallet.update({
          where: { userId },
          data: {
            balance: { increment: coinsEarned },
          },
        });

        await tx.transaction.create({
          data: {
            userId,
            transactionType: "earn",
            amount: coinsEarned,
            referenceId: session.id,
          },
        });
      } else {
        updatedWallet = await tx.wallet.findUnique({
          where: { userId },
        });
      }

      // Also give a tiny boost to the pet's affection and happiness if they have a pet!
      const userPet = await tx.pet.findUnique({
        where: { userId },
      });

      if (userPet) {
        const affectionBoost = Math.min(100, userPet.affection + 2);
        // Recalculate happiness with new affection
        const newHappiness = Math.min(
          100,
          Math.max(
            0,
            Math.round(
              affectionBoost * 0.3 +
                userPet.hunger * 0.25 +
                userPet.energy * 0.15 +
                userPet.cleanliness * 0.1 +
                70 * 0.2
            )
          )
        );

        await tx.pet.update({
          where: { id: userPet.id },
          data: {
            affection: affectionBoost,
            happiness: newHappiness,
          },
        });
      }

      return { session, wallet: updatedWallet };
    });

    const sessionMsg = coinsEarned > 0
      ? `Captured a bright smile (Score: ${Math.round(scoreVal * 10)}%)! Earned +${coinsEarned} Smile Coins.`
      : `Captured a smile (Score: ${Math.round(scoreVal * 10)}%)! Daily rewards limit reached.`;

    await prisma.activityLog.create({
      data: {
        userId,
        activity: "smile",
        details: sessionMsg,
      },
    });

    return res.status(200).json({
      message: coinsEarned > 0 ? `Successfully analyzed! Earned ${coinsEarned} Smile Coins.` : "Daily earning limit reached. Smile saved!",
      session: result.session,
      wallet: result.wallet,
      coinsEarned,
      remainingEarns: remainingEarns - (coinsEarned > 0 ? 1 : 0),
    });
  } catch (error: any) {
    console.error("Smile analysis save error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
