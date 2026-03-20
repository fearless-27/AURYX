import { useState } from "react";
import { useNotifications } from "@/hooks/useNotifications";
import type { Notification } from "@/hooks/useNotifications";
import { Bell, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

const NotificationTray = () => {
    const { notifications, unreadCount, markAsRead } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 hover:bg-white/10 transition-all relative touch-target"
                aria-label="View notifications"
                title="Notifications"
            >
                <Bell className={`w-5 h-5 ${unreadCount > 0 ? "text-primary animate-pulse" : "text-white/40"}`} />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(42,90,55%)]" />
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-40"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-3 w-80 glass rounded-[2rem] border border-white/10 shadow-2xl z-50 overflow-hidden"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <div>
                                    <h3 className="font-display text-lg text-white">Notifications</h3>
                                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-black">
                                        {unreadCount} UNREAD ALERTS
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 text-white/20 hover:text-white transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                {notifications.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <Bell className="w-8 h-8 text-white/5 mx-auto mb-3" />
                                        <p className="text-sm text-white/20">No notifications yet</p>
                                    </div>
                                ) : (
                                    notifications.map((n: Notification) => (
                                        <div
                                            key={n.id}
                                            className={`p-4 border-b border-white/5 transition-colors hover:bg-white/[0.02] relative group ${!n.read ? "bg-primary/5" : ""}`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!n.read ? "bg-primary" : "bg-white/10"}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm ${!n.read ? "font-bold text-white" : "text-white/60"}`}>
                                                        {n.title}
                                                    </p>
                                                    <p className="text-xs text-white/30 mt-1 line-clamp-2">
                                                        {n.message}
                                                    </p>
                                                    <p className="text-[10px] text-white/20 mt-2 uppercase font-black">
                                                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                                    </p>
                                                </div>
                                                {!n.read && (
                                                    <button
                                                        onClick={() => markAsRead(n.id)}
                                                        className="opacity-0 group-hover:opacity-100 p-2 text-primary hover:bg-primary/10 rounded-lg transition-all self-start"
                                                        title="Mark as read"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {notifications.length > 0 && (
                                <div className="p-4 bg-white/[0.02] text-center border-t border-white/5">
                                    <button className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em] hover:text-primary transition-colors">
                                        View All Activity
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationTray;
