import { Router, Request, Response } from "express";
import prisma from "../db.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
    try {
        const [totalUsers, totalTrips, recentUsers] = await Promise.all([
            prisma.user.count(),
            prisma.trip.count(),
            prisma.user.findMany({
                take: 4,
                orderBy: {
                    createdAt: "desc",
                },
                select: {
                    displayName: true,
                    firebaseUid: true,
                },
            }),
        ]);

        // Helper to get initials
        const getInitials = (name: string | null) => {
            if (!name) return "??";
            const parts = name.split(" ");
            if (parts.length >= 2) {
                return (parts[0][0] + parts[1][0]).toUpperCase();
            }
            return name.slice(0, 2).toUpperCase();
        };

        const formattedRecentUsers = recentUsers.map(user => ({
            name: user.displayName || "Explorer",
            initials: getInitials(user.displayName),
        }));

        res.json({
            totalUsers,
            totalTrips,
            recentUsers: formattedRecentUsers,
        });
    } catch (error) {
        console.error("CRITICAL: Error fetching stats from database!");
        console.error(error);
        res.status(500).json({
            error: "Internal server error",
            details: error instanceof Error ? error.message : "Unknown error"
        });
    }
});

export default router;
