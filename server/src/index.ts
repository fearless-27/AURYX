import "dotenv/config";
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import express, { Request, Response } from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import admin from "firebase-admin";
import tripRouter from "./routes/trips.js";
import favoriteRouter from "./routes/favorites.js";
import statsRouter from "./routes/stats.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// Sentry Initialization (only in production with a valid DSN)
const SENTRY_DSN = process.env.SENTRY_DSN;
const IS_PROD = process.env.NODE_ENV === "production";

if (SENTRY_DSN && IS_PROD) {
    Sentry.init({
        dsn: SENTRY_DSN,
        integrations: [
            nodeProfilingIntegration(),
        ],
        tracesSampleRate: 1.0,
    });
}

/* ═══════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════ */
const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
app.use(express.json({ limit: "1mb" }));

// Rate limiting — 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." },
});
app.use("/api/", apiLimiter);

/* ═══════════════════════════════════════
   ROUTES
   ═══════════════════════════════════════ */

/* ── Health Check (public, not rate-limited) ── */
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
                    "User-Agent": "AURYX-App/1.0 (contact: support@auryx.com)",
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

// Sentry error handler (only in production)
if (SENTRY_DSN && IS_PROD) {
    Sentry.setupExpressErrorHandler(app);
}

/* ── Serve Frontend ── */
const POSSIBLE_PATHS = [
    path.join(__dirname, "../../dist"), // Standard relative from server/dist
    path.join(process.cwd(), "dist"),    // Standard from root
];

// Find the first path that actually contains index.html
let resolvedPath = POSSIBLE_PATHS[0];
for (const p of POSSIBLE_PATHS) {
    if (fs.existsSync(path.join(p, "index.html"))) {
        resolvedPath = p;
        break;
    }
}

const FRONTEND_PATH_FINAL = resolvedPath;
const INDEX_EXISTS = fs.existsSync(path.join(FRONTEND_PATH_FINAL, "index.html"));

console.log(`[Frontend] Server CWD: ${process.cwd()}`);
console.log(`[Frontend] Serving from: ${FRONTEND_PATH_FINAL}`);
console.log(`[Frontend] Found index.html: ${INDEX_EXISTS}`);

if (IS_PROD || INDEX_EXISTS) {
    app.use(express.static(FRONTEND_PATH_FINAL));

    // Catch-all route for React client-side routing
    app.get("*", (req: Request, res: Response, next) => {
        if (!req.path.startsWith("/api/")) {
            const indexPath = path.join(FRONTEND_PATH_FINAL, "index.html");
            if (fs.existsSync(indexPath)) {
                res.sendFile(indexPath);
            } else {
                next();
            }
        } else {
            next();
        }
    });
}

app.listen(PORT, () => {
    console.log(`\n🚀 AURYX API server running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
