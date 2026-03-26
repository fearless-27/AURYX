import { useState, useEffect } from "react";
import { Outlet, useLocation, NavLink } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import NotificationTray from "@/components/dashboard/NotificationTray";
import { motion, AnimatePresence } from "framer-motion";
import {
    Menu,
    LayoutDashboard,
    Map,
    PlusCircle,
    Search,
    User,
} from "lucide-react";

// Pre-compute random floater positions at module level
const floaters = Array.from({ length: 8 }, () => ({
    x1: Math.random() * 1920,
    x2: Math.random() * 1920,
    y1: Math.random() * 1080,
    y2: Math.random() * 1080,
    duration: 10 + Math.random() * 20,
}));

// Mobile bottom nav items
const bottomNavItems = [
    { icon: LayoutDashboard, label: "Home", path: "/dashboard" },
    { icon: Map, label: "Trips", path: "/dashboard/trips" },
    { icon: PlusCircle, label: "Create", path: "/dashboard/create-trip" },
    { icon: Search, label: "Explore", path: "/dashboard/explore" },
    { icon: User, label: "Profile", path: "/dashboard/profile" },
];

const DashboardLayout = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const location = useLocation();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close menu when route changes on mobile
    useEffect(() => {
        if (isMobileMenuOpen) {
            setIsMobileMenuOpen(false);
        }
    }, [location.pathname, isMobileMenuOpen]);

    return (
        <div className="min-h-screen bg-black relative text-foreground flex overflow-x-hidden">
            {/* Cinematic Background Elements */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />

                {/* Subtle Grid Pattern */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none"></div>

                {/* Floaters — hidden on mobile for performance */}
                <div className="hidden md:block">
                    {floaters.map((f, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-[1px] h-[1px] bg-white opacity-20"
                            animate={{
                                x: [f.x1, f.x2],
                                y: [f.y1, f.y2],
                                opacity: [0.1, 0.5, 0.1],
                                scale: [1, 2, 1],
                            }}
                            transition={{
                                duration: f.duration,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                        />
                    ))}
                </div>
            </div>

            <Sidebar
                isOpen={isMobileMenuOpen}
                onToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                isCollapsed={isCollapsed}
                onCollapse={setIsCollapsed}
                isMobile={isMobile}
            />

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-14 pt-[env(safe-area-inset-top)] glass z-40 border-b border-white/5 flex items-center justify-between px-4">
                <span className="font-display font-black text-white tracking-widest text-sm italic uppercase">AURYX</span>
                <div className="flex items-center gap-2">
                    <NotificationTray />
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 touch-target"
                        aria-label="Open navigation menu"
                        title="Menu"
                    >
                        <Menu className="w-5 h-5 text-white" />
                    </button>
                </div>
            </div>

            <motion.main
                animate={{
                    paddingLeft: isMobile ? "0px" : (isCollapsed ? "80px" : "280px")
                }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                className="flex-1 min-h-screen transition-all duration-300 relative z-10 px-3 sm:px-4 md:px-8 py-4 pt-[calc(3.5rem+env(safe-area-inset-top,0px)+0.5rem)] md:pt-6 w-full max-w-[100vw] dashboard-content"
            >
                {/* Desktop Notification Area */}
                <div className="hidden md:flex justify-end mb-6">
                    <NotificationTray />
                </div>
                
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: -10 }}
                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                        className="w-full h-full"
                    >
                        <Outlet />
                    </motion.div>
                </AnimatePresence>
            </motion.main>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="mobile-bottom-nav md:hidden" aria-label="Mobile navigation">
                <div className="flex items-center justify-around px-2 py-1.5">
                    {bottomNavItems.map((item) => {
                        const isCreate = item.path === "/dashboard/create-trip";
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/dashboard"}
                                className={({ isActive }) =>
                                    `flex flex-col items-center justify-center gap-0.5 py-1.5 px-3 rounded-xl transition-all duration-200 touch-target relative ${
                                        isCreate
                                            ? ""
                                            : isActive
                                                ? "text-primary"
                                                : "text-white/30"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isCreate ? (
                                            <div className="w-12 h-12 -mt-5 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 border-4 border-black">
                                                <PlusCircle className="w-6 h-6 text-black" />
                                            </div>
                                        ) : (
                                            <>
                                                <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : ""}`} />
                                                {isActive && (
                                                    <motion.div
                                                        layoutId="bottomNavDot"
                                                        className="absolute -top-0.5 w-1 h-1 rounded-full bg-primary shadow-[0_0_6px_hsl(42,90%,55%)]"
                                                    />
                                                )}
                                            </>
                                        )}
                                        <span className={`text-[9px] font-bold uppercase tracking-wider ${isCreate ? "text-primary mt-0.5" : ""}`}>
                                            {item.label}
                                        </span>
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
};

export default DashboardLayout;
