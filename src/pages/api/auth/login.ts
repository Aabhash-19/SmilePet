import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../utils/db";
import { comparePassword, signToken, setAuthCookie } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Calculate streak update
    const lastLogin = new Date(user.lastLogin);
    const now = new Date();

    const lastLoginMidnight = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
    const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = nowMidnight.getTime() - lastLoginMidnight.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    let newStreak = user.currentStreak;
    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    } else if (user.currentStreak === 0) {
      newStreak = 1;
    }

    // Update user record
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLogin: now,
        currentStreak: newStreak,
      },
    });

    // Sign JWT
    const token = signToken({ userId: user.id });
    setAuthCookie(res, token);

    return res.status(200).json({
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        currentStreak: updatedUser.currentStreak,
      },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
