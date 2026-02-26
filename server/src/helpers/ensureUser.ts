import prisma from "../db.js";
import { AuthRequest } from "../middleware/auth.js";

/**
 * Upserts the user in PostgreSQL from Firebase Auth data.
 * Called from every authenticated route to ensure user exists.
 */
export async function ensureUser(req: AuthRequest) {
    if (!req.uid) throw new Error("No uid on request");

    return prisma.user.upsert({
        where: { firebaseUid: req.uid },
        update: {
            email: req.email || undefined,
            displayName: req.displayName || undefined,
        },
        create: {
            firebaseUid: req.uid,
            email: req.email,
            displayName: req.displayName,
        },
    });
}
