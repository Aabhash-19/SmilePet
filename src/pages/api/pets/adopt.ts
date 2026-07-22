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

  const { name, type } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: "Missing pet name or type" });
  }

  const allowedTypes = ["cat", "dog", "panda", "dragon"];
  if (!allowedTypes.includes(type.toLowerCase())) {
    return res.status(400).json({ error: "Invalid pet type. Must be cat, dog, panda, or dragon." });
  }

  try {
    const existingPet = await prisma.pet.findUnique({
      where: { userId },
    });

    if (existingPet) {
      return res.status(400).json({ error: "You already have adopted a pet." });
    }

    const pet = await prisma.pet.create({
      data: {
        userId,
        name,
        type: type.toLowerCase(),
        happiness: 65,
        hunger: 60,
        energy: 80,
        affection: 30,
        cleanliness: 80,
        level: 1,
        experience: 0,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        activity: "adopt",
        details: `Adopted ${name} the ${type.toUpperCase()}! Welcome to the family! 💖`,
      },
    });

    return res.status(201).json({ pet });
  } catch (error: any) {
    console.error("Pet adoption error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
