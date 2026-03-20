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
import notificationRouter from "./routes/notifications.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { createServer } from "http";
import { initSocket } from "./lib/socket.js";
import { requireAuth } from "./middleware/auth.js";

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
app.use("/api/trips", requireAuth, tripRouter);
app.use("/api/favorites", requireAuth, favoriteRouter);
app.use("/api/stats", requireAuth, statsRouter);
app.use("/api/notifications", requireAuth, notificationRouter);

/* ── Location Proxy (to avoid CORS) ── */
/* ... existing location proxy ... */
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

const server = createServer(app);
initSocket(server, ALLOWED_ORIGINS);

// Sentry error handler (only in production)
if (SENTRY_DSN && IS_PROD) {
    Sentry.setupExpressErrorHandler(app);
}

/* ── Serve Frontend ── */
// ... existing frontend serving logic ...
const rootPath = process.cwd();
const serverDistPath = __dirname;
const frontendPaths = [
    path.resolve(rootPath, "dist"),
    path.resolve(serverDistPath, "../../dist"),
    path.resolve(rootPath, "server/dist")
];

let finalFrontendPath = "";
let foundIndex = false;

console.log(`[Diagnostic] NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`[Diagnostic] CWD: ${rootPath}`);
console.log(`[Diagnostic] __dirname: ${serverDistPath}`);

for (const p of frontendPaths) {
    const indexPath = path.join(p, "index.html");
    const exists = fs.existsSync(indexPath);
    console.log(`[Diagnostic] Checking path: ${p} -> found index.html: ${exists}`);
    if (exists) {
        finalFrontendPath = p;
        foundIndex = true;
        break;
    }
}

if (foundIndex) {
    console.log(`[Frontend] Successfully resolved to: ${finalFrontendPath}`);
    app.use(express.static(finalFrontendPath));

    // Explicit root handler to be safe
    app.get("/", (_req: Request, res: Response) => {
        res.sendFile(path.join(finalFrontendPath, "index.html"));
    });

    // Catch-all for React Router - Using middleware to avoid Express 5 path-to-regexp issues
    app.use((req: Request, res: Response, next) => {
        // Only handle GET requests that aren't for the API
        if (req.method === "GET" && !req.path.startsWith("/api/")) {
            const indexPath = path.join(finalFrontendPath, "index.html");
            if (fs.existsSync(indexPath)) {
                return res.sendFile(indexPath);
            }
        }
        next();
    });
} else {
    console.error(`[Frontend] CRITICAL: Could not find frontend 'dist' folder in any expected location!`);
    console.error(`[Frontend] Root directory contents:`, fs.readdirSync(rootPath));
}

server.listen(PORT, () => {
    console.log(`\n🚀 AURYX API server running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
