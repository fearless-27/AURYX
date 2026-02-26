import { Router, Response } from "express";
import prisma from "../db.js";
import { AuthRequest } from "../middleware/auth.js";
import { ensureUser } from "../helpers/ensureUser.js";

const router = Router();

/* ─── GET /api/favorites ─── */
router.get("/", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const favorites = await prisma.favorite.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
        });
        // Return just the destination names as an array
        res.json(favorites.map((f: any) => f.destinationName));
    } catch (err) {
        console.error("GET /api/favorites error:", err);
        res.status(500).json({ error: "Failed to fetch favorites" });
    }
});

/* ─── POST /api/favorites/toggle ─── */
router.post("/toggle", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const { destinationName } = req.body;

        if (!destinationName) {
            res.status(400).json({ error: "destinationName is required" });
            return;
        }

        // Check if already favorited
        const existing = await prisma.favorite.findUnique({
            where: {
                userId_destinationName: {
                    userId: user.id,
                    destinationName,
                },
            },
        });

        if (existing) {
            // Remove
            await prisma.favorite.delete({ where: { id: existing.id } });
            res.json({ action: "removed", destinationName });
        } else {
            // Add
            await prisma.favorite.create({
                data: { userId: user.id, destinationName },
            });
            res.json({ action: "added", destinationName });
        }
    } catch (err) {
        console.error("POST /api/favorites/toggle error:", err);
        res.status(500).json({ error: "Failed to toggle favorite" });
    }
});

export default router;
