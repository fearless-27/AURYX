import { motion } from "framer-motion";
import { Plane, Hotel, Camera, Utensils } from "lucide-react";

const events = [
    { icon: Plane, title: "Flight to Paris", time: "Mar 15 · 10:00 AM", status: "upcoming" },
    { icon: Hotel, title: "Check-in Hotel Le Marais", time: "Mar 15 · 2:00 PM", status: "upcoming" },
    { icon: Camera, title: "Eiffel Tower Visit", time: "Mar 16 · 9:00 AM", status: "upcoming" },
    { icon: Utensils, title: "Dinner at Café de Flore", time: "Mar 16 · 7:00 PM", status: "upcoming" },
];

const TravelTimeline = () => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass rounded-xl p-5"
    >
        <h3 className="font-display font-semibold text-foreground mb-4">Upcoming Activities</h3>
        <div className="relative">
            <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-border" />
            <div className="space-y-4">
                {events.map((event, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.1 }}
                        className="flex items-start gap-4 relative group cursor-pointer"
                    >
                        <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center z-10 group-hover:bg-primary/20 group-hover:border-primary/50 transition-all">
                            <event.icon className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 pb-4">
                            <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                                {event.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">{event.time}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    </motion.div>
);

export default TravelTimeline;
