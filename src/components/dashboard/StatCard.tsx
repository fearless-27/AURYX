import { motion } from "framer-motion";
import type { ComponentType } from "react";
import AnimatedCounter from "./AnimatedCounter";

interface StatCardProps {
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: string;
    numValue?: number;
    prefix?: string;
    change?: string;
    index?: number;
}

const StatCard = ({ icon: Icon, label, value, numValue, prefix = "", change, index = 0 }: StatCardProps) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="glass glass-hover rounded-xl p-5 cursor-pointer group"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm text-muted-foreground mb-1">{label}</p>
                <h3 className="text-2xl font-display font-bold text-foreground">
                    {numValue !== undefined ? (
                        <AnimatedCounter target={numValue} prefix={prefix} />
                    ) : (
                        value
                    )}
                </h3>
                {change && (
                    <span className="text-xs text-success mt-1 inline-block">{change}</span>
                )}
            </div>
            <motion.div
                whileHover={{ rotate: 12 }}
                className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:shadow-[0_0_20px_hsl(42_90%_55%/0.15)] transition-all"
            >
                <Icon className="w-5 h-5 text-primary" />
            </motion.div>
        </div>
    </motion.div>
);

export default StatCard;
