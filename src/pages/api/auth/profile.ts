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

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: true,
        pet: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Calculate and update daily login streak dynamically as per real time calendar
    const lastLogin = new Date(user.lastLogin);
    const now = new Date();

    const lastLoginMidnight = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
    const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = nowMidnight.getTime() - lastLoginMidnight.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    let updatedStreak = user.currentStreak;
    let shouldUpdateUser = false;

    if (diffDays === 1) {
      updatedStreak += 1;
      shouldUpdateUser = true;
    } else if (diffDays > 1) {
      updatedStreak = 1;
      shouldUpdateUser = true;
    } else if (user.currentStreak === 0) {
      updatedStreak = 1;
      shouldUpdateUser = true;
    }

    let finalUser = user;
    if (shouldUpdateUser) {
      finalUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLogin: now,
          currentStreak: updatedStreak,
        },
        include: {
          wallet: true,
          pet: true,
        },
      });
    }

    // Decay pet stats on load if a pet exists!
    let pet = finalUser.pet;
    if (pet) {
      const lastUpdated = new Date(pet.lastUpdated);
      const elapsedHours = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60);

      if (elapsedHours >= 0.5) { // Decay only if at least 30 mins elapsed to avoid micro-updates
        // Decay parameters:
        // - Hunger increases (+1.5% per hour)
        // - Energy, Affection, Happiness, Cleanliness decrease (-1.5% per hour)
        const decayRate = elapsedHours * 1.5;
        
        const newHunger = Math.min(100, pet.hunger + Math.round(decayRate));
        const newEnergy = Math.max(0, pet.energy - Math.round(decayRate));
        const newAffection = Math.max(0, pet.affection - Math.round(decayRate));
        const newHappiness = Math.max(0, pet.happiness - Math.round(decayRate));
        const newCleanliness = Math.max(0, pet.cleanliness - Math.round(decayRate));

        pet = await prisma.pet.update({
          where: { id: pet.id },
          data: {
            hunger: newHunger,
            energy: newEnergy,
            affection: newAffection,
            cleanliness: newCleanliness,
            happiness: newHappiness,
            lastUpdated: now,
          },
        });
      }
    }

    return res.status(200).json({
      user: {
        id: finalUser.id,
        name: finalUser.name,
        email: finalUser.email,
        currentStreak: finalUser.currentStreak,
        createdAt: finalUser.createdAt,
        profilePic: finalUser.profilePic,
      },
      wallet: finalUser.wallet,
      pet,
    });
  } catch (error: any) {
    console.error("Profile fetch error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
