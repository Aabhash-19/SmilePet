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

  const { action } = req.body;
  if (!action) {
    return res.status(400).json({ error: "Missing interaction action" });
  }

  try {
    const pet = await prisma.pet.findUnique({
      where: { userId },
    });

    if (!pet) {
      return res.status(404).json({ error: "You don't have a pet to interact with. Adopt one first!" });
    }

    const now = new Date();
    const lastInteraction = new Date(pet.lastInteractionDate);

    // Check if it's a new calendar day to reset caps
    const isNewDay =
      now.getFullYear() !== lastInteraction.getFullYear() ||
      now.getMonth() !== lastInteraction.getMonth() ||
      now.getDate() !== lastInteraction.getDate();

    let playsToday = isNewDay ? 0 : pet.playsToday;
    let sleepsToday = isNewDay ? 0 : pet.sleepsToday;
    let bathsToday = isNewDay ? 0 : pet.bathsToday;

    let hunger = pet.hunger;
    let energy = pet.energy;
    let cleanliness = pet.cleanliness;
    let affection = pet.affection;
    let happiness = pet.happiness;
    let xpGain = 0;
    let message = "";

    if (action === "play") {
      if (playsToday >= 3) {
        return res.status(400).json({
          error: `You can only play with ${pet.name} 3 times a day!`,
        });
      }
      if (energy < 15) {
        return res.status(400).json({
          error: `${pet.name} is too tired to play! Let them sleep first.`,
        });
      }

      energy = Math.max(0, energy - 15);
      cleanliness = Math.max(0, cleanliness - 10);
      affection = Math.min(100, affection + 5);
      happiness = Math.min(100, happiness + 5);
      hunger = Math.min(100, hunger + 10); // play increases hunger
      playsToday += 1;
      xpGain = 15;
      message = `You played with ${pet.name}! Affection and Happiness boosted (+5%), Hunger increased (+10%). Total plays today: ${playsToday}`;
    } else if (action === "clean") {
      if (bathsToday >= 3) {
        return res.status(400).json({
          error: `You can only bathe ${pet.name} 3 times a day!`,
        });
      }

      energy = Math.min(100, energy + 25);
      cleanliness = Math.min(100, cleanliness + 25);
      affection = Math.min(100, affection + 25);
      happiness = Math.min(100, happiness + 25);
      bathsToday += 1;
      xpGain = 10;
      message = `You gave ${pet.name} a luxury bath! Cleanliness, Energy, Affection, and Happiness increased by 25%. Total baths today: ${bathsToday}`;
    } else if (action === "sleep") {
      if (sleepsToday >= 3) {
        return res.status(400).json({
          error: `You can only let ${pet.name} sleep 3 times a day!`,
        });
      }

      energy = Math.min(100, energy + 25); // sleep increases energy by 25 points
      sleepsToday += 1;
      xpGain = 10;
      message = `${pet.name} took a refreshing nap! Energy restored by 25%. Total sleeps today: ${sleepsToday}`;
    } else {
      return res.status(400).json({ error: "Invalid interaction action" });
    }

    // Calculate level up
    let level = pet.level;
    let experience = pet.experience + xpGain;
    const xpNeeded = level * 100;
    let leveledUp = false;

    if (experience >= xpNeeded) {
      experience -= xpNeeded;
      level += 1;
      leveledUp = true;
      message += ` Level Up! ${pet.name} is now level ${level}!`;
    }

    const updatedPet = await prisma.pet.update({
      where: { id: pet.id },
      data: {
        hunger,
        energy,
        cleanliness,
        affection,
        level,
        experience,
        happiness,
        playsToday,
        sleepsToday,
        bathsToday,
        lastInteractionDate: now,
      },
    });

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
      leveledUp,
    });
  } catch (error: any) {
    console.error("Pet interaction error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
