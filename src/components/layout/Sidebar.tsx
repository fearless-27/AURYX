import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useNotifications } from "@/hooks/useNotifications";
import {
    LayoutDashboard,
    Map,
    PlusCircle,
    User,
    Calendar,
    Search,
    BarChart3,
    Globe,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Sparkles,
    X
} from "lucide-react";

interface SidebarProps {
    isOpen?: boolean;
    onToggle?: () => void;
    isCollapsed: boolean;
    onCollapse: (collapsed: boolean) => void;
    isMobile?: boolean;
}

const Sidebar = ({ isOpen, onToggle, isCollapsed, onCollapse, isMobile }: SidebarProps) => {
    const { unreadCount } = useNotifications();
    const [userName, setUserName] = useState("Explorer");
    const [userInitials, setUserInitials] = useState("EX");
    const [userPhoto, setUserPhoto] = useState<string | null>(null);

    const dynamicNavItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", badge: unreadCount },
        { icon: Map, label: "My Trips", path: "/dashboard/trips", badge: 0 },
        { icon: PlusCircle, label: "Create Trip", path: "/dashboard/create-trip", badge: 0 },
        { icon: Calendar, label: "Calendar", path: "/dashboard/calendar", badge: 0 },
        { icon: Search, label: "Explore", path: "/dashboard/explore", badge: 0 },
        { icon: BarChart3, label: "Budget", path: "/dashboard/budget", badge: 0 },
        { icon: User, label: "Profile", path: "/dashboard/profile", badge: 0 },
    ];

    useEffect(() => {
        let unsubscribeFirestore: (() => void) | null = null;

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (user) {
                const initialName = user.displayName || "Explorer";
                setUserName(initialName);
                setUserInitials(initialName.substring(0, 2).toUpperCase());
                setUserPhoto(user.photoURL);

                unsubscribeFirestore = onSnapshot(doc(db, "users", user.uid), (doc) => {
                    if (doc.exists()) {
                        const data = doc.data();
                        if (data.displayName) {
                            setUserName(data.displayName);
                            setUserInitials(data.displayName.substring(0, 2).toUpperCase());
                        }
                        if (data.photoURL) {
                            setUserPhoto(data.photoURL);
                        }
                    }
                });
            } else {
                setUserName("Explorer");
                setUserInitials("EX");
                setUserPhoto(null);
                if (unsubscribeFirestore) unsubscribeFirestore();
            }
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeFirestore) unsubscribeFirestore();
        };
    }, []);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            window.location.href = "/";
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <motion.aside
            initial={false}
            animate={{
                width: isMobile ? 280 : (isCollapsed ? 80 : 280),
                x: isMobile ? (isOpen ? 0 : "-100%") : 0
            }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="fixed left-0 top-0 h-screen glass border-r border-white/5 z-[60] flex flex-col"
        >
            {/* Mobile Close Button */}
            <div className="md:hidden absolute top-5 right-5 z-[70]">
                <button
                    onClick={onToggle}
                    className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all shadow-xl touch-target"
                    aria-label="Close menu"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
            {/* Logo Section */}
            <div className="flex items-center gap-3 px-6 h-20 border-b border-white/5">
                <motion.div
                    whileHover={{ rotate: 180, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 10 }}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20"
                >
                    <Globe className="w-6 h-6 text-black" />
                </motion.div>
                <AnimatePresence>
                    {!isCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="flex flex-col"
                        >
                            <span className="font-display font-black text-xl text-white tracking-tight leading-none">
                                AUR<span className="text-gradient-gold">YX</span>
                            </span>
                            <span className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em] mt-1">Premium AI Travel</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
                {dynamicNavItems.map((item) => {
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/dashboard"}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative ${isActive
                                    ? "bg-white/5 text-primary"
                                    : "text-white/50 hover:bg-white/[0.03] hover:text-white"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeNavIndicator"
                                            className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1.5 h-8 bg-primary rounded-r-full shadow-[0_0_15px_hsl(42,90,55%)]"
                                        />
                                    )}
                                    <div className={`relative ${isActive ? "scale-110" : "group-hover:scale-110"} transition-transform`}>
                                        <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-primary" : "text-white/40 group-hover:text-white"}`} />
                                        {isActive && (
                                            <motion.div
                                                layoutId="glow"
                                                className="absolute inset-[-8px] bg-primary/20 blur-xl -z-10 rounded-full"
                                            />
                                        )}
                                    </div>
                                    <AnimatePresence>
                                        {!isCollapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, x: -5 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -5 }}
                                                className="text-sm font-bold whitespace-nowrap flex-1"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                    {item.badge > 0 && !isCollapsed && (
                                        <span className="px-2 py-0.5 rounded-lg bg-primary text-black text-[10px] font-black">
                                            {item.badge}
                                        </span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Profile Section */}
            <div className="p-4 space-y-2 border-t border-white/5 bg-white/[0.01]">
                {/* Profile Link (Non-button) */}
                <Link
                    to="/dashboard/profile"
                    className={`flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 transition-all hover:bg-white/10 ${isCollapsed ? "justify-center" : ""}`}
                >
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 overflow-hidden border border-white/10 shadow-inner">
                        {userPhoto ? (
                            <img loading="lazy" src={userPhoto} alt={userName} className="w-full h-full object-cover scale-110 transition-transform hover:scale-125" />
                        ) : (
                            <span className="text-xs font-black text-primary">{userInitials}</span>
                        )}
                    </div>
                    {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white truncate leading-tight">{userName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                                <span className="text-[10px] text-primary font-black uppercase tracking-widest">Explorer Pro</span>
                            </div>
                        </div>
                    )}
                </Link>

                <div className="flex gap-2">
                    <button
                        onClick={handleSignOut}
                        className={`flex items-center gap-3 p-3.5 rounded-2xl text-white/40 hover:bg-rose-500/10 hover:text-rose-500 transition-all group ${isCollapsed ? "flex-1 justify-center" : "flex-1"}`}
                        title="Sign Out"
                    >
                        <LogOut className="w-5 h-5 flex-shrink-0 group-hover:-translate-x-1 transition-transform" />
                        {!isCollapsed && <span className="text-sm font-bold">Log Out</span>}
                    </button>

                    <button
                        onClick={() => onCollapse(!isCollapsed)}
                        className={`flex items-center justify-center p-3.5 rounded-2xl text-white/40 hover:bg-white/5 hover:text-white transition-all touch-target ${isCollapsed ? "w-full" : "w-12"}`}
                        title={isCollapsed ? "Expand" : "Collapse"}
                        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                    </button>
                </div>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
