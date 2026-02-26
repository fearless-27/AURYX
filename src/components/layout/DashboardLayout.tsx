import { Outlet } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import { motion } from "framer-motion";

const DashboardLayout = () => {
    return (
        <div className="min-h-screen bg-black relative overflow-x-hidden text-foreground">
            {/* Cinematic Background Elements */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />

                {/* Subtle Grid Pattern */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none"></div>

                {/* Floaters */}
                {[...Array(8)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-[1px] h-[1px] bg-white opacity-20"
                        animate={{
                            x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
                            y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
                            opacity: [0.1, 0.5, 0.1],
                            scale: [1, 2, 1],
                        }}
                        transition={{
                            duration: 10 + Math.random() * 20,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                    />
                ))}
            </div>

            <Sidebar />
            <main className="ml-[260px] min-h-screen transition-all duration-300 relative z-10 px-4 md:px-8 py-6">
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardLayout;
