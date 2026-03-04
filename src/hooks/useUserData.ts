import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { fetchTrips, createTrip, updateTrip, deleteTrip, fetchFavorites, toggleFavorite, checkApiHealth, type ApiTrip } from "@/lib/api";

/* ─── Helper: read from localStorage (safe) ─── */
function readFromStorage<T>(uid: string, key: string): T | null {
    try {
        const raw = localStorage.getItem(`gobi_${uid}_${key}`);
        if (raw !== null) return JSON.parse(raw) as T;
    } catch { /* corrupt or unavailable */ }
    return null;
}

/* ─── Helper: write to localStorage (safe) ─── */
function writeToStorage<T>(uid: string, key: string, value: T): void {
    try {
        localStorage.setItem(`gobi_${uid}_${key}`, JSON.stringify(value));
    } catch { /* full or unavailable — silently fail */ }
}

/**
 * useUserData — Persists user-specific data to PostgreSQL (with localStorage fallback).
 *
 * - When backend API is available → reads/writes to PostgreSQL
 * - When backend is unreachable → falls back to localStorage
 * - Uses `auth.currentUser` for instant initialisation
 *
 * @param key          Unique namespace key  (e.g. "saved_trips")
 * @param defaultValue Value when nothing is stored
 * @returns            [value, setValue, userId]
 */
export function useUserData<T>(
    key: string,
    defaultValue: T
): [T, (val: T | ((prev: T) => T)) => void, string | null, boolean] {

    // ── 1. Instant UID check ──
    const [userId, setUserId] = useState<string | null>(
        () => auth.currentUser?.uid ?? null
    );
    const authResolved = useRef(!!auth.currentUser);
    const defaultRef = useRef(defaultValue);

    // ── 2. Lazy-initialised value from localStorage ──
    const [value, setValueInternal] = useState<T>(() => {
        const uid = auth.currentUser?.uid;
        if (uid) {
            const stored = readFromStorage<T>(uid, key);
            if (stored !== null) return stored;
        }
        return defaultValue;
    });

    const [isLoading, setIsLoading] = useState(true);

    // ── 3. Track if API is available ──
    const apiAvailable = useRef<boolean | null>(null);

    // ── 4. Auth state listener ──
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (user) => {
            authResolved.current = true;
            setUserId(user?.uid ?? null);
        });
        return () => unsub();
    }, []);

    // ── 5. Load data on userId change ──
    useEffect(() => {
        if (!authResolved.current) return;
        if (!userId) {
            setValueInternal(defaultRef.current);
            return;
        }

        // Try API first, fall back to localStorage
        const loadData = async () => {
            setIsLoading(true);
            // Check API health once
            if (apiAvailable.current === null) {
                apiAvailable.current = await checkApiHealth();
            }

            if (apiAvailable.current && key === "saved_trips") {
                try {
                    const trips = await fetchTrips();
                    const mapped = trips.map((t: ApiTrip) => ({
                        id: t.id,
                        tripName: t.tripName,
                        destination: t.destination,
                        startDate: t.startDate,
                        endDate: t.endDate,
                        description: t.description || "",
                        travelers: t.travelers,
                        style: t.style || "",
                        sections: t.sections || [],
                        totalBudget: t.totalBudget,
                        createdAt: t.createdAt,
                    }));
                    setValueInternal(mapped as unknown as T);
                    writeToStorage(userId, key, mapped); // sync to localStorage
                    setIsLoading(false);
                    return;
                } catch {
                    // API failed, fall through to localStorage
                }
            }

            if (apiAvailable.current && key === "explore_favorites") {
                try {
                    const favs = await fetchFavorites();
                    setValueInternal(favs as unknown as T);
                    writeToStorage(userId, key, favs);
                    setIsLoading(false);
                    return;
                } catch {
                    // fall through
                }
            }

            // Fallback: localStorage
            const stored = readFromStorage<T>(userId, key);
            if (stored !== null) {
                setValueInternal(stored);
            } else {
                setValueInternal(defaultRef.current);
            }
            setIsLoading(false);
        };

        loadData();
    }, [userId, key]);

    // ── 6. Persist-on-change setter ──
    const setValue = useCallback(
        (val: T | ((prev: T) => T)) => {
            setValueInternal((prev) => {
                const next =
                    typeof val === "function"
                        ? (val as (prev: T) => T)(prev)
                        : val;
                const uid = userId ?? auth.currentUser?.uid;
                if (uid) writeToStorage(uid, key, next);
                return next;
            });
        },
        [userId, key]
    );

    return [value, setValue, userId, isLoading];
}

export function useTrips() {
    const [trips, setTrips, userId, isLoading] = useUserData<ApiTrip[]>("saved_trips", []);

    const addTrip = useCallback(async (tripData: Omit<ApiTrip, 'id' | 'createdAt'>) => {
        // Try API first
        try {
            const healthy = await checkApiHealth();
            if (healthy) {
                const created = await createTrip(tripData);
                setTrips((prev: ApiTrip[]) => [...prev, {
                    id: created.id,
                    tripName: created.tripName,
                    destination: created.destination,
                    startDate: created.startDate,
                    endDate: created.endDate,
                    description: created.description || "",
                    travelers: created.travelers,
                    style: created.style || "",
                    sections: created.sections || [],
                    totalBudget: created.totalBudget,
                    createdAt: created.createdAt,
                }]);
                return;
            }
        } catch {
            // fall through to localStorage-only
        }
        // Fallback: just add to local state
        setTrips((prev: ApiTrip[]) => [...prev, { ...tripData, id: Date.now().toString(), createdAt: new Date().toISOString() }]);
    }, [setTrips]);

    const removeTrip = useCallback(async (id: string) => {
        // Optimistic local update
        setTrips((prev: ApiTrip[]) => prev.filter(t => t.id !== id));

        // Try API
        try {
            const healthy = await checkApiHealth();
            if (healthy) {
                await deleteTrip(id);
            }
        } catch {
            // Already updated locally, API sync failed
        }
    }, [setTrips]);

    const editTrip = useCallback(async (id: string, data: Partial<Omit<ApiTrip, 'id' | 'createdAt'>>) => {
        // Try API first
        try {
            const healthy = await checkApiHealth();
            if (healthy) {
                const updated = await updateTrip(id, data);
                setTrips((prev: ApiTrip[]) => prev.map(t => t.id === id ? {
                    ...t,
                    ...updated,
                    description: updated.description || "",
                    style: updated.style || "",
                    sections: updated.sections || [],
                } : t));
                return;
            }
        } catch {
            // fall through to local update
        }
        // Local update
        setTrips((prev: ApiTrip[]) => prev.map(t => t.id === id ? { ...t, ...data } : t));
    }, [setTrips]);

    return { trips, setTrips, addTrip, removeTrip, editTrip, userId, isLoading };
}

/**
 * useFavorites — Dedicated hook for favorites that persists to PostgreSQL.
 */
export function useFavorites() {
    const [favArr, setFavArr, userId] = useUserData<string[]>("explore_favorites", []);

    const favSet = useMemo(() => new Set(favArr), [favArr]);

    const toggle = useCallback(async (name: string) => {
        // Optimistic local update
        setFavArr((prev: string[]) => {
            const s = new Set(prev);
            if (s.has(name)) s.delete(name);
            else s.add(name);
            return Array.from(s);
        });

        // Try API
        try {
            const healthy = await checkApiHealth();
            if (healthy) {
                await toggleFavorite(name);
            }
        } catch {
            // Already updated locally, API sync failed silently
        }
    }, [setFavArr]);

    return { favorites: favSet, toggle, userId };
}

/**
 * useUserDataSet — Legacy Set<string> hook (kept for backward compatibility).
 */
export function useUserDataSet(
    key: string
): [Set<string>, (updater: (prev: Set<string>) => Set<string>) => void, string | null] {
    const [arr, setArr, userId] = useUserData<string[]>(key, []);
    const setVal = useMemo(() => new Set(arr), [arr]);

    const setSet = useCallback(
        (updater: (prev: Set<string>) => Set<string>) => {
            setArr((prevArr: string[]) => {
                const prevSet = new Set(prevArr);
                const nextSet = updater(prevSet);
                return Array.from(nextSet);
            });
        },
        [setArr]
    );

    return [setVal, setSet, userId];
}
