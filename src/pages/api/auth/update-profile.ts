import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../utils/db";
import { getUserIdFromRequest, hashPassword } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { name, password, profilePic } = req.body;

  try {
    const updateData: any = {};

    if (name !== undefined) {
      if (!name || name.trim().length === 0) {
        return res.status(400).json({ error: "Name cannot be empty" });
      }
      updateData.name = name.trim();
    }

    if (password !== undefined && password !== "") {
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long" });
      }
      updateData.passwordHash = await hashPassword(password);
    }

    if (profilePic !== undefined) {
      updateData.profilePic = profilePic;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return res.status(200).json({
      message: "Profile updated successfully!",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        currentStreak: updatedUser.currentStreak,
        createdAt: updatedUser.createdAt,
        profilePic: updatedUser.profilePic,
      },
    });
  } catch (error: any) {
    console.error("Update profile error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
