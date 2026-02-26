import { Request, Response, NextFunction } from "express";
import admin from "firebase-admin";

// Initialize Firebase Admin (uses Application Default Credentials or env)
if (!admin.apps.length) {
    admin.initializeApp({
        projectId: "gobi-f9fff",
    });
}

// Extend Express Request to carry authenticated user info
export interface AuthRequest extends Request {
    uid?: string;
    email?: string;
    displayName?: string;
}

/**
 * Firebase Auth middleware.
 * Verifies the Bearer token from the Authorization header.
 * Populates req.uid, req.email, req.displayName.
 */
export async function requireAuth(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Missing or invalid Authorization header" });
        return;
    }

    const token = header.split("Bearer ")[1];
    try {
        const decoded = await admin.auth().verifyIdToken(token);
        req.uid = decoded.uid;
        req.email = decoded.email;
        req.displayName = decoded.name;
        next();
    } catch (err) {
        console.error("Auth verification failed:", err);
        res.status(401).json({ error: "Invalid or expired token" });
    }
}
