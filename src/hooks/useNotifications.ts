import { useState, useEffect, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

const SOCKET_URL = "http://localhost:3001";

export interface Notification {
    id: string;
    type: string;
    title: string;
    message?: string;
    read: boolean;
    createdAt: string;
}

export const useNotifications = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [socket, setSocket] = useState<Socket | null>(null);
    const { toast } = useToast();

    const fetchNotifications = useCallback(async (token: string) => {
        try {
            const response = await fetch(`${SOCKET_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setNotifications(data);
                setUnreadCount(data.filter((n: Notification) => !n.read).length);
            }
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    }, []);

    useEffect(() => {
        let currentSocket: Socket | null = null;

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const token = await user.getIdToken();
                fetchNotifications(token);

                currentSocket = io(SOCKET_URL, {
                    auth: { token },
                    withCredentials: true
                });

                currentSocket.on("connect", () => {
                    console.log("🔌 Connected to Notification Server");
                    currentSocket?.emit("join", user.uid);
                });

                currentSocket.on("notification", (newNotif: Notification) => {
                    console.log("🔔 New Notification received:", newNotif);
                    setNotifications(prev => [newNotif, ...prev]);
                    setUnreadCount(prev => prev + 1);
                    toast({
                        title: newNotif.title,
                        description: newNotif.message,
                    });
                });

                setSocket(currentSocket);
            } else {
                if (currentSocket) {
                    currentSocket.disconnect();
                    setSocket(null);
                }
                setNotifications([]);
                setUnreadCount(0);
            }
        });

        return () => {
            unsubscribe();
            if (currentSocket) currentSocket.disconnect();
        };
    }, [fetchNotifications, toast]);

    const markAsRead = async (id: string) => {
        const user = auth.currentUser;
        if (!user) return;
        const token = await user.getIdToken();

        try {
            await fetch(`${SOCKET_URL}/api/notifications/read/${id}`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    };

    return { notifications, unreadCount, markAsRead };
};
