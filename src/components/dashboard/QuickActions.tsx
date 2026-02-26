import { motion } from "framer-motion";
import { Plus, Search, Calendar, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";

const actions = [
    { icon: Plus, label: "New Trip", path: "/dashboard/create-trip", color: "from-primary to-accent" },
    { icon: Search, label: "Explore", path: "/dashboard/explore", color: "from-info to-primary" },
    { icon: Calendar, label: "Calendar", path: "/dashboard/calendar", color: "from-success to-info" },
    { icon: BarChart3, label: "Budget", path: "/dashboard/budget", color: "from-warning to-primary" },
];

const QuickActions = () => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
    >
        <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
            {actions.map((action) => (
                <motion.div
                    key={action.label}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                >
                    <Link
                        to={action.path}
                        className={`flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br ${action.color} bg-opacity-10 border border-border hover:border-primary/30 transition-all group`}
                        style={{ background: `linear-gradient(135deg, hsl(var(--card)), hsl(var(--surface-hover)))` }}
                    >
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity`}>
                            <action.icon className="w-5 h-5 text-background" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{action.label}</span>
                    </Link>
                </motion.div>
            ))}
        </div>
    </motion.div>
);

export default QuickActions;
