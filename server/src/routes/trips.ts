import { Router, Response } from "express";
import prisma from "../db.js";
import { AuthRequest } from "../middleware/auth.js";
import { ensureUser } from "../helpers/ensureUser.js";

const router = Router();

/* ─── GET /api/trips ─── */
router.get("/", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const trips = await prisma.trip.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
        });
        res.json(trips);
    } catch (err) {
        console.error("GET /api/trips error:", err);
        res.status(500).json({ error: "Failed to fetch trips" });
    }
});

/* ─── POST /api/trips ─── */
router.post("/", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const { tripName, destination, startDate, endDate, description, travelers, style, totalBudget, sections } = req.body;

        const trip = await prisma.trip.create({
            data: {
                userId: user.id,
                tripName: tripName || "Untitled Trip",
                destination: destination || "",
                startDate: startDate || "",
                endDate: endDate || "",
                description: description || "",
                travelers: travelers || 1,
                style: style || "",
                totalBudget: totalBudget || 0,
                sections: sections || [],
            },
        });
        res.status(201).json(trip);
    } catch (err) {
        console.error("POST /api/trips error:", err);
        res.status(500).json({ error: "Failed to create trip" });
    }
});

/* ─── DELETE /api/trips/:id ─── */
router.delete("/:id", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const trip = await prisma.trip.findFirst({
            where: { id: req.params.id as string, userId: user.id },
        });
        if (!trip) {
            res.status(404).json({ error: "Trip not found" });
            return;
        }
        await prisma.trip.delete({ where: { id: trip.id } });
        res.json({ success: true });
    } catch (err) {
        console.error("DELETE /api/trips error:", err);
        res.status(500).json({ error: "Failed to delete trip" });
    }
});

export default router;
