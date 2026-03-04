import { auth } from "./firebase";

const API_BASE = (import.meta.env.VITE_API_BASE || "") + "/api";

// Cache the health check result
let _apiHealthy: boolean | null = null;
let _healthCheckPromise: Promise<boolean> | null = null;

/**
 * Get the current user's Firebase ID token for API auth.
 */
async function getAuthToken(): Promise<string | null> {
    const user = auth.currentUser;
    if (!user) return null;
    try {
        return await user.getIdToken();
    } catch {
        return null;
    }
}

/**
 * Authenticated fetch wrapper — injects Bearer token automatically.
 */
async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string> || {}),
    };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return fetch(`${API_BASE}${path}`, { ...options, headers });
}

/* ═══════════════════════════════════════
   TRIPS API
═══════════════════════════════════════ */

export interface TripSection {
    id: number;
    title: string;
    description: string;
    budget: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface ApiTrip {
    id: string;
    tripName: string;
    destination: string;
    startDate: string;
    endDate: string;
    description: string | null;
    travelers: number;
    style: string | null;
    totalBudget: number;
    sections: TripSection[];
    createdAt: string;
}

export async function fetchTrips(): Promise<ApiTrip[]> {
    const res = await apiFetch("/trips");
    if (!res.ok) throw new Error("Failed to fetch trips");
    return res.json();
}

export async function createTrip(trip: Omit<ApiTrip, "id" | "createdAt">): Promise<ApiTrip> {
    const res = await apiFetch("/trips", {
        method: "POST",
        body: JSON.stringify(trip),
    });
    if (!res.ok) throw new Error("Failed to create trip");
    return res.json();
}

export async function deleteTrip(id: string): Promise<void> {
    const res = await apiFetch(`/trips/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete trip");
}

export async function updateTrip(id: string, data: Partial<Omit<ApiTrip, "id" | "createdAt">>): Promise<ApiTrip> {
    const res = await apiFetch(`/trips/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update trip");
    return res.json();
}

/* ═══════════════════════════════════════
   STATS API
═══════════════════════════════════════ */

export interface ApiStats {
    totalUsers: number;
    totalTrips: number;
    recentUsers: { name: string; initials: string }[];
}

export async function fetchStats(): Promise<ApiStats> {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
}

/* ═══════════════════════════════════════
   FAVORITES API
═══════════════════════════════════════ */

export async function fetchFavorites(): Promise<string[]> {
    const res = await apiFetch("/favorites");
    if (!res.ok) throw new Error("Failed to fetch favorites");
    return res.json();
}

export async function toggleFavorite(destinationName: string): Promise<{ action: string }> {
    const res = await apiFetch("/favorites/toggle", {
        method: "POST",
        body: JSON.stringify({ destinationName }),
    });
    if (!res.ok) throw new Error("Failed to toggle favorite");
    return res.json();
}

/* ═══════════════════════════════════════
   HEALTH CHECK (cached, non-blocking)
═══════════════════════════════════════ */

export async function checkApiHealth(): Promise<boolean> {
    // Return cached result if we already checked
    if (_apiHealthy !== null) return _apiHealthy;

    // Deduplicate concurrent calls
    if (_healthCheckPromise) return _healthCheckPromise;

    _healthCheckPromise = (async () => {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 1500);
            const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
            clearTimeout(timeout);
            _apiHealthy = res.ok;
        } catch {
            _apiHealthy = false;
        }
        _healthCheckPromise = null;
        return _apiHealthy;
    })();

    return _healthCheckPromise;
}
