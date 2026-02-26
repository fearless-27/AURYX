import { motion } from "framer-motion";
import { Cloud, Sun, CloudRain, Wind } from "lucide-react";

const forecasts = [
    { city: "Paris", temp: 14, icon: Cloud, condition: "Cloudy" },
    { city: "Tokyo", temp: 22, icon: Sun, condition: "Sunny" },
    { city: "Bali", temp: 30, icon: CloudRain, condition: "Tropical" },
];

const WeatherWidget = () => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-xl p-5"
    >
        <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
            <Wind className="w-4 h-4 text-primary" />
            Destination Weather
        </h3>
        <div className="space-y-3">
            {forecasts.map((f, i) => (
                <motion.div
                    key={f.city}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface-hover transition-colors cursor-pointer"
                >
                    <div className="flex items-center gap-3">
                        <f.icon className="w-5 h-5 text-primary" />
                        <div>
                            <p className="text-sm font-medium text-foreground">{f.city}</p>
                            <p className="text-xs text-muted-foreground">{f.condition}</p>
                        </div>
                    </div>
                    <span className="text-lg font-display font-bold text-foreground">{f.temp}°C</span>
                </motion.div>
            ))}
        </div>
    </motion.div>
);

export default WeatherWidget;
