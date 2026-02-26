import "dotenv/config";
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import express, { Request, Response } from "express";
import cors from "cors";
import admin from "firebase-admin";
import tripRouter from "./routes/trips.js";
import favoriteRouter from "./routes/favorites.js";
import statsRouter from "./routes/stats.js";

// Sentry Initialization
Sentry.init({
    dsn: process.env.SENTRY_DSN,
    integrations: [
        nodeProfilingIntegration(),
    ],
    // Tracing
    tracesSampleRate: 1.0, //  Capture 100% of the transactions
});

/* ═══════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════ */
const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

// Firebase Admin
if (!admin.apps.length) {
    admin.initializeApp({ projectId: "gobi-f9fff" });
}

/* ═══════════════════════════════════════
   MIDDLEWARE
   ═══════════════════════════════════════ */
const ALLOWED_ORIGINS = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
    : ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173"];

app.use(cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
}));
app.use(express.json());

/* ═══════════════════════════════════════
   ROUTES
   ═══════════════════════════════════════ */

/* ── Health Check (public) ── */
app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/* ── Modular Routers ── */
app.use("/api/trips", tripRouter);
app.use("/api/favorites", favoriteRouter);
app.use("/api/stats", statsRouter);

/* ── Location Proxy (to avoid CORS) ── */
app.get("/api/location/search", async (req: Request, res: Response) => {
    try {
        const { q } = req.query;
        if (!q) {
            res.status(400).json({ error: "Query parameter 'q' is required" });
            return;
        }

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q as string)}&limit=5&addressdetails=1`,
            {
                headers: {
                    "User-Agent": "Vantura-App/1.0 (contact: support@vantura.com)",
                },
            }
        );

        if (!response.ok) {
            throw new Error(`Nominatim API responded with ${response.status}`);
        }

        const data = await response.json();
        res.json(data);
    } catch (err) {
        console.error("Location proxy error:", err);
        res.status(500).json({ error: "Failed to fetch locations from provider" });
    }
});

/* ═══════════════════════════════════════
   START
   ═══════════════════════════════════════ */
// Basic health check
app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Sentry error handler
Sentry.setupExpressErrorHandler(app);

app.listen(PORT, () => {
    console.log(`\n🚀 Vantura API server running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

