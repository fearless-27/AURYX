import { Router, Response } from "express";
import prisma from "../db.js";
import { AuthRequest } from "../middleware/auth.js";
import { ensureUser } from "../helpers/ensureUser.js";

const router = Router();

/* ─── GET /api/notifications ─── */
router.get("/", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        const notifications = await prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
            take: 20
        });
        res.json(notifications);
    } catch (err) {
        console.error("GET /api/notifications error:", err);
        res.status(500).json({ error: "Failed to fetch notifications" });
    }
});

/* ─── POST /api/notifications/read/:id ─── */
router.post("/read/:id", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        await prisma.notification.update({
            where: { id: req.params.id as string, userId: user.id },
            data: { read: true }
        });
        res.json({ success: true });
    } catch (err) {
        console.error("POST /api/notifications/read/:id error:", err);
        res.status(500).json({ error: "Failed to mark as read" });
    }
});

/* ─── POST /api/notifications/read-all ─── */
router.post("/read-all", async (req: AuthRequest, res: Response) => {
    try {
        const user = await ensureUser(req);
        await prisma.notification.updateMany({
            where: { userId: user.id, read: false },
            data: { read: true }
        });
        res.json({ success: true });
    } catch (err) {
        console.error("POST /api/notifications/read-all error:", err);
        res.status(500).json({ error: "Failed to mark all as read" });
    }
});

export default router;
