import { Router, Response } from "express";
import prisma from "../db.js";
import { AuthRequest } from "../middleware/auth.js";
import { ensureUser } from "../helpers/ensureUser.js";
import { TripCreateSchema, TripUpdateSchema } from "../lib/validateTrip.js";
import { createNotification } from "../lib/sendNotification.js";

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
    } catch (err: unknown) {
        // If DB is unreachable (P1001, P1002) return empty array gracefully
        const error = err instanceof Error ? err : new Error(String(err));
        const code = (error as { code?: string })?.code ?? "";
        if (code === "P1001" || code === "P1002" || error.message.includes("Can't reach database")) {
            console.warn("GET /api/trips: Database unreachable — returning empty fallback");
            res.json([]);
            return;
        }
        console.error("GET /api/trips error:", err);
        res.status(500).json({ error: "Failed to fetch trips" });
    }
});

/* ─── POST /api/trips ─── */
router.post("/", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);

        // Validate input with Zod
        const parsed = TripCreateSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: "Validation failed",
                details: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        const data = parsed.data;
        const trip = await prisma.trip.create({
            data: {
                userId: user.id,
                tripName: data.tripName,
                destination: data.destination,
                startDate: data.startDate,
                endDate: data.endDate,
                description: data.description,
                travelers: data.travelers,
                style: data.style,
                totalBudget: data.totalBudget,
                sections: data.sections,
            },
        });

        // Send real-time notification
        await createNotification({
            userId: user.id,
            type: "trip",
            title: "New Journey Created",
            message: `Your trip to ${data.destination} has been scheduled successfully.`
        });

        res.status(201).json(trip);
    } catch (err) {
        console.error("POST /api/trips error:", err);
        res.status(500).json({ error: "Failed to create trip" });
    }
});

/* ─── PUT /api/trips/:id ─── */
router.put("/:id", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);

        // Verify ownership
        const existing = await prisma.trip.findFirst({
            where: { id: req.params.id as string, userId: user.id },
        });
        if (!existing) {
            res.status(404).json({ error: "Trip not found" });
            return;
        }

        // Validate input with Zod (partial — all fields optional)
        const parsed = TripUpdateSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: "Validation failed",
                details: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        const data = parsed.data;
        const trip = await prisma.trip.update({
            where: { id: existing.id },
            data: {
                ...(data.tripName !== undefined && { tripName: data.tripName }),
                ...(data.destination !== undefined && { destination: data.destination }),
                ...(data.startDate !== undefined && { startDate: data.startDate }),
                ...(data.endDate !== undefined && { endDate: data.endDate }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.travelers !== undefined && { travelers: data.travelers }),
                ...(data.style !== undefined && { style: data.style }),
                ...(data.totalBudget !== undefined && { totalBudget: data.totalBudget }),
                ...(data.sections !== undefined && { sections: data.sections }),
            },
        });
        res.json(trip);
    } catch (err) {
        console.error("PUT /api/trips error:", err);
        res.status(500).json({ error: "Failed to update trip" });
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
